import "server-only";

import {
  createAdminClient,
} from "@/lib/supabase/admin";

import {
  DIFFICULTY_LIST,
} from "@/config/difficulties";

import {
  SCHEDULER_CONFIG,
} from "@/config/scheduler";

import {
  discoverCandidates,
  selectCandidates,
} from "./selection";

import type {
  SchedulerContext,
  SchedulerResult,
} from "./types";

function addDays(
  date: string,
  days: number
): string {
  const result = new Date(
    `${date}T00:00:00Z`
  );

  result.setUTCDate(
    result.getUTCDate() + days
  );

  return result.toISOString().slice(0, 10);
}

export async function runScheduler():
  Promise<SchedulerResult> {
  const startTime = Date.now();

  const supabase = createAdminClient();

  const { data: run, error: runError } =
    await supabase
      .from("scheduler_runs")
      .insert({
        status: "running",
      })
      .select("id")
      .single();

  if (runError || !run) {
    throw new Error(
      "Unable to initialise scheduler run."
    );
  }

  const runId = run.id as string;

  let created = 0;
  let skipped = 0;
  let remaining = 0;

  const errors: string[] = [];

  let status: SchedulerResult["status"] =
    "completed";

  try {
    // RETRIEVE EXISTING SCHEDULE

    const {
      data: contextData,
      error: contextError,
    } = await supabase.rpc(
      "get_scheduler_context"
    );

    if (contextError || !contextData) {
      throw new Error(
        "Unable to retrieve scheduler context."
      );
    }

    const context =
      contextData as SchedulerContext;

    // FIND EMPTY CHALLENGE SLOTS

    const emptySlots: {
      date: string;
      difficulty:
        typeof DIFFICULTY_LIST[number];
    }[] = [];

    for (
      let offset = 0;
      offset < SCHEDULER_CONFIG.DAYS_AHEAD;
      offset++
    ) {
      const date = addDays(
        context.today,
        offset
      );

      for (const difficulty of DIFFICULTY_LIST) {
        const existing = context.schedule.some(
          (slot) =>
            slot.date === date &&
            slot.difficulty === difficulty.id
        );

        if (existing) {
          skipped++;
          continue;
        }

        emptySlots.push({
          date,
          difficulty,
        });
      }
    }

    // DISCOVER MUSIC ONLY WHEN NECESSARY

    if (emptySlots.length > 0) {
      const candidates =
        await discoverCandidates();

      if (candidates.length === 0) {
        throw new Error(
          "No eligible Deezer tracks discovered."
        );
      }

      // PROCESS EMPTY SLOTS

      for (const slot of emptySlots) {
        const eligible = selectCandidates(
          candidates,
          context,
          slot.difficulty.id,
          slot.date
        ).slice(
          0,
          SCHEDULER_CONFIG.MAX_SELECTION_ATTEMPTS
        );

        let inserted = false;

        for (const track of eligible) {
          const { data, error } =
            await supabase.rpc(
              "scheduler_create_challenge",
              {
                p_date: slot.date,

                p_difficulty:
                  slot.difficulty.id,

                p_track: track,
              }
            );

          if (error) {
            console.error(
              "Scheduler insertion failed:",
              error
            );

            continue;
          }

          if (data !== true) {
            continue;
          }

          created++;
          inserted = true;

          // UPDATE LOCAL SCHEDULING CONTEXT

          context.schedule.push({
            date: slot.date,

            difficulty: slot.difficulty.id,

            trackId: track.providerId,
            artistId: track.artistId,

            title: track.title,
            artist: track.artist,
          });

          context.recentSongs.push({
            date: slot.date,
            trackId: track.providerId,

            title: track.title,
            artist: track.artist,
          });

          break;
        }

        if (!inserted) {
          remaining++;

          errors.push(
            `${slot.date} - ${slot.difficulty.name}: No suitable track assigned.`
          );
        }
      }
    }

    if (remaining > 0) {
      status = "partial";
    }

  } catch (error) {
    status = "failed";

    errors.push(
      error instanceof Error
        ? error.message
        : "Unexpected scheduler error."
    );
  }

  // RECORD RUN RESULTS

  const { error: updateError } =
    await supabase
      .from("scheduler_runs")
      .update({
        status,

        challenges_created: created,
        challenges_skipped: skipped,

        error_message:
          errors.length > 0
            ? errors.join("\n").slice(0, 5000)
            : null,

        completed_at:
          new Date().toISOString(),
      })
      .eq("id", runId);

  if (updateError) {
    console.error(
      "Unable to update scheduler log:",
      updateError
    );

    errors.push(
      "Scheduler run log could not be updated."
    );
  }

  return {
    success: status === "completed",

    runId,
    status,

    created,
    skipped,
    remaining,

    errors,

    durationMs: Date.now() - startTime,
  };
}
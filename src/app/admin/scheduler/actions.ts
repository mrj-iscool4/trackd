"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import {
  createClient,
} from "@/lib/supabase/server";

import {
  runScheduler,
} from "@/lib/scheduler/engine";

import type {
  SchedulerActionResponse,
} from "@/types/scheduler";

// ─────────────────────────────────────
// PERMISSIONS
// ─────────────────────────────────────

async function getOwnerClient() {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "is_owner"
  );

  if (error || data !== true) {
    return null;
  }

  return supabase;
}

function refreshAdministration() {
  revalidatePath("/admin");
  revalidatePath("/admin/scheduler");
  revalidatePath("/admin/challenges");
  revalidatePath("/play");
}

// ─────────────────────────────────────
// GENERATE CHALLENGES
// ─────────────────────────────────────

export async function generateChallenges():
  Promise<SchedulerActionResponse> {

  const supabase = await getOwnerClient();

  if (!supabase) {
    return {
      success: false,
      error: "Permission denied.",
    };
  }

  try {
    const result = await runScheduler();

    refreshAdministration();

    if (result.status === "failed") {
      return {
        success: false,
        error:
          "Generation failed. Check the scheduler history.",
      };
    }

    if (result.status === "partial") {
      return {
        success: true,
        message:
          `Generated ${result.created} challenges. ` +
          `${result.remaining} slots remain empty.`,
      };
    }

    return {
      success: true,

      message:
        result.created === 0
          ? "All upcoming challenges are already scheduled."
          : `Successfully generated ${result.created} challenges.`,
    };

  } catch (error) {
    console.error(
      "Manual generation failed:",
      error
    );

    return {
      success: false,
      error: "Unable to generate challenges.",
    };
  }
}

// ─────────────────────────────────────
// BULK PUBLICATION
// ─────────────────────────────────────

const publicationSchema = z.object({
  date: z.iso.date(),
  publish: z.boolean(),
});

export async function bulkPublishChallenges(
  date: string,
  publish: boolean
): Promise<SchedulerActionResponse> {

  const parsed = publicationSchema.safeParse({
    date,
    publish,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Invalid publication request.",
    };
  }

  const supabase = await getOwnerClient();

  if (!supabase) {
    return {
      success: false,
      error: "Permission denied.",
    };
  }

  const { data, error } = await supabase.rpc(
    "admin_bulk_publish_challenges",
    {
      p_date: parsed.data.date,
      p_publish: parsed.data.publish,
    }
  );

  if (error) {
    console.error(
      "Bulk publication failed:",
      error
    );

    return {
      success: false,
      error: "Unable to update challenges.",
    };
  }

  refreshAdministration();

  return {
    success: true,

    message:
      data === 0
        ? "No eligible challenges to update."
        : `${data} challenges ${
            publish
              ? "published"
              : "unpublished"
          }.`,
  };
}
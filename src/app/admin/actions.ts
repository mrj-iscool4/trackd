"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { getDeezerTrack } from "@/lib/music/deezer";
import { isDifficultyId } from "@/config/difficulties";

import type {
  AdminActionResponse,
  ScheduledChallenge,
} from "@/types/admin";

const scheduleSchema = z.object({
  date: z.iso.date(),

  difficulty: z.string().refine(
    isDifficultyId
  ),

  trackId: z.string().regex(/^[0-9]{1,20}$/),

  publish: z.boolean(),
});

async function getAdminClient() {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "is_owner"
  );

  if (error || data !== true) {
    return null;
  }

  return supabase;
}

export async function scheduleChallenge(
  date: string,
  difficulty: string,
  trackId: string,
  publish: boolean
): Promise<AdminActionResponse> {
  const parsed = scheduleSchema.safeParse({
    date,
    difficulty,
    trackId,
    publish,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Invalid challenge configuration.",
    };
  }

  const supabase = await getAdminClient();

  if (!supabase) {
    return {
      success: false,
      error: "Permission denied.",
    };
  }

  try {
    const track = await getDeezerTrack(
      parsed.data.trackId
    );

    const { error } = await supabase.rpc(
      "admin_schedule_challenge",
      {
        p_date: parsed.data.date,
        p_difficulty: parsed.data.difficulty,
        p_track: track,
        p_publish: parsed.data.publish,
      }
    );

    if (error) {
      console.error("Challenge scheduling:", error);

      const allowedErrors = [
        "Cannot schedule past challenges",
        "Invalid music track",
        "Difficulty unavailable",
        "Today's published challenge cannot be changed",
        "Players have already started this challenge",
        "This song is already assigned to another difficulty",
      ];

      return {
        success: false,
        error: allowedErrors.includes(error.message)
          ? error.message
          : "Unable to schedule challenge.",
      };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/challenges");
    revalidatePath("/play");

    return {
      success: true,
      message: publish
        ? "Challenge published."
        : "Challenge saved as draft.",
    };
  } catch (error) {
    console.error("Schedule challenge:", error);

    return {
      success: false,
      error: "Unable to retrieve or schedule this track.",
    };
  }
}

export async function loadChallenges(
  date: string
): Promise<{
  success: boolean;
  challenges?: ScheduledChallenge[];
  error?: string;
}> {
  if (!z.iso.date().safeParse(date).success) {
    return {
      success: false,
      error: "Invalid date.",
    };
  }

  const supabase = await getAdminClient();

  if (!supabase) {
    return {
      success: false,
      error: "Permission denied.",
    };
  }

  const { data, error } = await supabase.rpc(
    "admin_get_challenges",
    {
      p_date: date,
    }
  );

  if (error) {
    return {
      success: false,
      error: "Unable to retrieve challenges.",
    };
  }

  return {
    success: true,
    challenges: data as ScheduledChallenge[],
  };
}
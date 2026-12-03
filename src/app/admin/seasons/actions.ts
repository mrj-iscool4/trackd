"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

// ─────────────────────────────────────
// PERMISSIONS
// ─────────────────────────────────────

async function getOwnerClient() {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("is_owner");

  return !error && data === true
    ? supabase
    : null;
}

// ─────────────────────────────────────
// CACHE REVALIDATION
// ─────────────────────────────────────

function refreshSeasons() {
  revalidatePath("/seasons");
  revalidatePath("/hall-of-fame");
  revalidatePath("/admin/seasons");
  revalidatePath("/seasons/[id]", "page");
}

// ─────────────────────────────────────
// VALIDATION
// ─────────────────────────────────────

const seasonSchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(300),
  start: z.iso.date(),
});

// ─────────────────────────────────────
// CREATE SEASON
// ─────────────────────────────────────

export async function createSeason(input: {
  name: string;
  description: string;
  start: string;
}) {
  const parsed = seasonSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid season details.",
    };
  }

  const supabase = await getOwnerClient();

  if (!supabase) {
    return {
      success: false,
      message: "Permission denied.",
    };
  }

  const { error } = await supabase.rpc(
    "admin_create_season",
    {
      p_name: parsed.data.name,
      p_description: parsed.data.description,
      p_start: parsed.data.start,
    }
  );

  if (error) {
    console.error("[SEASONS] Creation failed:", error);

    return {
      success: false,
      message:
        "Unable to create season. Check the dates and existing schedule.",
    };
  }

  refreshSeasons();

  return {
    success: true,
    message: "Season created successfully.",
  };
}

// ─────────────────────────────────────
// CANCEL SEASON
// ─────────────────────────────────────

export async function cancelSeason(id: string) {
  if (!z.uuid().safeParse(id).success) {
    return {
      success: false,
      message: "Invalid season.",
    };
  }

  const supabase = await getOwnerClient();

  if (!supabase) {
    return {
      success: false,
      message: "Permission denied.",
    };
  }

  const { data, error } = await supabase.rpc(
    "admin_cancel_season",
    {
      p_season_id: id,
    }
  );

  if (error || data !== true) {
    if (error) {
      console.error("[SEASONS] Cancellation failed:", error);
    }

    return {
      success: false,
      message: "This season cannot be cancelled.",
    };
  }

  refreshSeasons();

  return {
    success: true,
    message: "Season cancelled.",
  };
}

// ─────────────────────────────────────
// PROCESS COMPETITIVE SEASONS
// ─────────────────────────────────────

export async function processSeasons() {
  const owner = await getOwnerClient();

  if (!owner) {
    return {
      success: false,
      message: "Permission denied.",
    };
  }

  // Prevent season processing during development.

  if (
    process.env.COMPETITIVE_SEASONS_ENABLED !== "true"
  ) {
    return {
      success: false,
      message: "Competitive season processing is disabled.",
    };
  }

  try {
    const supabase = createAdminClient();

    const { data, error } = await supabase.rpc(
      "process_competitive_seasons"
    );

    if (error) {
      throw error;
    }

    if (!data || data.success !== true) {
      throw new Error("Invalid season processing response.");
    }

    refreshSeasons();

    return {
      success: true,
      message:
        `${data.seasonsFinalised} finalised · ` +
        `${data.seasonsActivated} activated · ` +
        `${data.titlesAwarded} titles awarded`,
    };
  } catch (error) {
    console.error(
      "[SEASONS] Manual processing failed:",
      error
    );

    return {
      success: false,
      message: "Season processing failed.",
    };
  }
}
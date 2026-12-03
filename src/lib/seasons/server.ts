import "server-only";

import { cache } from "react";
import { connection } from "next/server";

import { createClient } from "@/lib/supabase/server";

import type {
  SeasonOverview,
  SeasonLeaderboardData,
  HallOfFamePlayer,
  PlayerSeasonResult,
} from "@/types/season";

export const SEASON_PAGE_SIZE = 25;

// ─────────────────────────────────────────
// COMPETITIVE SEASONS
// ─────────────────────────────────────────

export const getSeasons = cache(
  async (): Promise<SeasonOverview> => {
    await connection();

    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "get_competitive_seasons"
    );

    if (error || !data) {
      console.error("[SEASONS] Overview error:", error);

      throw new Error("Unable to retrieve seasons.");
    }

    return data as SeasonOverview;
  }
);

// ─────────────────────────────────────────
// SEASON LEADERBOARD
// ─────────────────────────────────────────

export const getSeasonLeaderboard = cache(
  async (
    seasonId: string,
    page = 1
  ): Promise<SeasonLeaderboardData | null> => {
    await connection();

    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "get_season_leaderboard",
      {
        p_season_id: seasonId,
        p_limit: SEASON_PAGE_SIZE,
        p_offset:
          (Math.max(1, page) - 1) *
          SEASON_PAGE_SIZE,
      }
    );

    if (error) {
      if (error.message === "Season not found") {
        return null;
      }

      console.error(
        "[SEASONS] Leaderboard error:",
        error
      );

      throw new Error("Unable to retrieve rankings.");
    }

    return data as SeasonLeaderboardData;
  }
);

// ─────────────────────────────────────────
// HALL OF FAME
// ─────────────────────────────────────────

export const getHallOfFame = cache(
  async (): Promise<HallOfFamePlayer[]> => {
    await connection();

    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "get_hall_of_fame"
    );

    if (error) {
      console.error(
        "[SEASONS] Hall of Fame error:",
        error
      );

      throw new Error("Unable to retrieve champions.");
    }

    return (data ?? []) as HallOfFamePlayer[];
  }
);

// ─────────────────────────────────────────
// PLAYER SEASON HISTORY
// ─────────────────────────────────────────

export const getPlayerSeasonHistory = cache(
  async (
    username: string
  ): Promise<PlayerSeasonResult[]> => {
    await connection();

    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "get_player_season_history",
      {
        p_username: username,
      }
    );

    if (error) {
      console.error(
        "[SEASONS] Player history error:",
        error
      );

      throw new Error("Unable to retrieve season history.");
    }

    return (data ?? []) as PlayerSeasonResult[];
  }
);
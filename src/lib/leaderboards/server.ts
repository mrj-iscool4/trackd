import "server-only";

import { cache } from "react";

import {
  createClient,
} from "@/lib/supabase/server";

import type {
  DifficultyId,
} from "@/config/difficulties";

import type {
  LeaderboardCategory,
  LeaderboardData,
} from "@/types/leaderboard";

export const LEADERBOARD_PAGE_SIZE = 25;

export const LEADERBOARD_CATEGORIES = [
  "global",
  "daily",
  "weekly",
  "monthly",
  "difficulty",
  "streaks",
  "accuracy",
] as const;

export function isLeaderboardCategory(
  value: string
): value is LeaderboardCategory {
  return LEADERBOARD_CATEGORIES.includes(
    value as LeaderboardCategory
  );
}

export const getLeaderboard = cache(
  async (
    category: LeaderboardCategory = "global",
    difficulty: DifficultyId | null = null,
    page: number = 1
  ): Promise<LeaderboardData> => {

    const supabase = await createClient();

    const offset =
      (Math.max(1, page) - 1) *
      LEADERBOARD_PAGE_SIZE;

    const { data, error } = await supabase.rpc(
      "get_leaderboard",
      {
        p_category: category,
        p_difficulty: difficulty,
        p_limit: LEADERBOARD_PAGE_SIZE,
        p_offset: offset,
      }
    );

    if (error || !data) {
      console.error(
        "Leaderboard request failed:",
        error
      );

      throw new Error(
        "Unable to retrieve leaderboard."
      );
    }

    return data as LeaderboardData;
  }
);
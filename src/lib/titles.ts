import "server-only";

import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export interface PlayerTitle {
  id: string;
  name: string;
  description: string;
  rarity: string;
  color: string;
  icon: string | null;

  requirementType: string;
  requirementValue: number;
  difficultyId: string | null;

  progress: number;
  unlocked: boolean;
  unlockedAt: string | null;
  equipped: boolean;
}

export const getPlayerTitles = cache(async () => {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const [
    profileResult,
    titlesResult,
    ownershipResult,
    statisticsResult,
    difficultyResult,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("equipped_title_id, setup_completed")
      .eq("id", user.id)
      .single(),

    supabase
      .from("titles")
      .select("*"),

    supabase
      .from("user_titles")
      .select("title_id, unlocked_at")
      .eq("user_id", user.id),

    supabase
      .from("user_statistics")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle(),

    supabase
      .from("user_difficulty_statistics")
      .select("*")
      .eq("user_id", user.id),
  ]);

  if (
    profileResult.error ||
    titlesResult.error ||
    ownershipResult.error ||
    statisticsResult.error ||
    difficultyResult.error
  ) {
    throw new Error("Unable to retrieve title collection.");
  }

  if (!profileResult.data.setup_completed) {
    return null;
  }

  const statistics = statisticsResult.data;

  const ownership = new Map(
    (ownershipResult.data ?? []).map((title) => [
      title.title_id,
      title.unlocked_at,
    ])
  );

  const difficulties = new Map(
    (difficultyResult.data ?? []).map((difficulty) => [
      difficulty.difficulty_id,
      difficulty,
    ])
  );

  const titles: PlayerTitle[] = (titlesResult.data ?? [])
    .filter(
      (title) =>
        !title.hidden || ownership.has(title.id)
    )
    .map((title) => {
      const unlocked = ownership.has(title.id);

      const requirement = Math.max(
        1,
        title.requirement_value ?? 1
      );

      let progress = 0;

      switch (title.requirement_type) {
        case "difficulty_completions":
          progress =
            difficulties.get(title.difficulty_id)
              ?.games_won ?? 0;
          break;

        case "total_completions":
          progress = statistics?.games_won ?? 0;
          break;

        case "streak":
          progress = statistics?.longest_streak ?? 0;
          break;

        case "first_attempt":
          progress = title.difficulty_id
            ? difficulties.get(title.difficulty_id)
                ?.first_attempt_wins ?? 0
            : statistics?.first_attempt_wins ?? 0;
          break;

        case "manual":
          progress = unlocked ? requirement : 0;
          break;
      }

      return {
        id: title.id,
        name: title.name,
        description: title.description,
        rarity: title.rarity,
        color: title.color,
        icon: title.icon,

        requirementType: title.requirement_type,
        requirementValue: requirement,
        difficultyId: title.difficulty_id,

        progress: unlocked
          ? requirement
          : Math.min(progress, requirement),

        unlocked,
        unlockedAt: ownership.get(title.id) ?? null,

        equipped:
          profileResult.data.equipped_title_id ===
          title.id,
      };
    });

  return {
    titles,
    equippedTitleId:
      profileResult.data.equipped_title_id,
  };
});
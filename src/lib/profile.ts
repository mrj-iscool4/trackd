import "server-only";

import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export const getProfileByUsername = cache(
  async (username: string) => {
    const supabase = await createClient();

    const { data: profile, error } = await supabase
      .from("profiles")
      .select(`
        id,
        username,
        display_name,
        avatar_url,
        banner_url,
        bio,
        role,
        verified,
        equipped_title_id,
        created_at,
        setup_completed
      `)
      .eq("username", username.toLowerCase())
      .eq("setup_completed", true)
      .maybeSingle();

    if (error) {
      throw new Error("Unable to retrieve player profile.");
    }

    if (!profile) {
      return null;
    }

    const [
      statisticsResult,
      difficultiesResult,
      titlesResult,
      ownedTitlesResult,
      equippedTitleResult,
    ] = await Promise.all([
      supabase
        .from("user_statistics")
        .select("*")
        .eq("user_id", profile.id)
        .maybeSingle(),

      supabase
        .from("user_difficulty_statistics")
        .select("*")
        .eq("user_id", profile.id),

      supabase
        .from("titles")
        .select("id, name, description, rarity, color, icon"),

      supabase
        .from("user_titles")
        .select("title_id, unlocked_at")
        .eq("user_id", profile.id)
        .order("unlocked_at", { ascending: false }),

      profile.equipped_title_id
        ? supabase
            .from("titles")
            .select("id, name, rarity, color, icon")
            .eq("id", profile.equipped_title_id)
            .maybeSingle()
        : Promise.resolve({
            data: null,
            error: null,
          }),
    ]);

    if (
      statisticsResult.error ||
      difficultiesResult.error ||
      titlesResult.error ||
      ownedTitlesResult.error ||
      equippedTitleResult.error
    ) {
      throw new Error("Unable to retrieve player statistics.");
    }

    const titleDefinitions = new Map(
      (titlesResult.data ?? []).map((title) => [
        title.id,
        title,
      ])
    );

    const unlockedTitles = (ownedTitlesResult.data ?? [])
      .flatMap((ownership) => {
        const title = titleDefinitions.get(
          ownership.title_id
        );

        if (!title) return [];

        return [{
          ...title,
          unlockedAt: ownership.unlocked_at,
        }];
      });

    return {
      id: profile.id,
      username: profile.username,
      displayName: profile.display_name,
      avatar: profile.avatar_url,
      banner: profile.banner_url,
      bio: profile.bio,
      role: profile.role,
      verified: profile.verified,
      createdAt: profile.created_at,

      title: equippedTitleResult.data,

      statistics: statisticsResult.data,
      difficulties: difficultiesResult.data ?? [],
      unlockedTitles,

      xp: statisticsResult.data?.total_xp ?? 0,
    };
  }
);

export type PlayerProfile = NonNullable<
  Awaited<ReturnType<typeof getProfileByUsername>>
>;
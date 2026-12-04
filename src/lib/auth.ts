import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export const getCurrentUser = cache(async () => {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const [profileResult, statisticsResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single(),
    supabase
      .from("user_statistics")
      .select("*")
      .eq("user_id", user.id)
      .single(),
  ]);

  const { data: profile, error } = profileResult;
  if (error || !profile) {
    return null;
  }
  const { data: statistics } = statisticsResult;

  let title = null;

  if (profile.equipped_title_id) {
    const { data } = await supabase
      .from("titles")
      .select("id, name, color, rarity, icon")
      .eq("id", profile.equipped_title_id)
      .maybeSingle();

    title = data;
  }

  return {
    id: user.id,
    email: user.email,

    username: profile.username,
    displayName: profile.display_name,
    avatar: profile.avatar_url,

    role: profile.role,
    verified: profile.verified,
    setupCompleted: profile.setup_completed,

    title,
    xp: statistics?.total_xp ?? 0,

    statistics,
  };
});

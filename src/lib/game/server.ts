import "server-only";

import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

import type {
  DailyOverview,
} from "@/types/game";

export const getDailyOverview = cache(
  async (): Promise<DailyOverview | null> => {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    const { data, error } = await supabase.rpc(
      "get_daily_overview"
    );

    if (error) {
      console.error("Daily overview error:", error);

      throw new Error(
        "Unable to retrieve daily challenges."
      );
    }

    return data as DailyOverview;
  }
);
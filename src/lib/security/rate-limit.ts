import "server-only";

import { createClient } from "@/lib/supabase/server";

export type RateLimitAction =
  | "music.search"
  | "game.audio"
  | "game.guess"
  | "game.start"
  | "notifications.read"
  | "admin.mutation"
  | "notifications.broadcast";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfter: number;
}

export async function consumeRateLimit(
  action: RateLimitAction
): Promise<RateLimitResult> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "consume_rate_limit",
    {
      p_action: action,
    }
  );

  if (error || !data) {
    console.error(
      "[SECURITY] Rate limit unavailable:",
      error
    );

    return {
      allowed: false,
      remaining: 0,
      retryAfter: 60,
    };
  }

  return {
    allowed: data.allowed === true,
    remaining: Number(data.remaining ?? 0),
    retryAfter: Number(data.retryAfter ?? 0),
  };
}

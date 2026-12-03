import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export type SecurityEventType =
  | "rate_limit_exceeded"
  | "restricted_account_request"
  | "invalid_game_request"
  | "unauthorised_audio_request"
  | "permission_denied"
  | "reward_integrity_failure";

export async function logSecurityEvent({
  userId,
  event,
  severity = "warning",
  details = {},
}: {
  userId: string | null;
  event: SecurityEventType;
  severity?: "info" | "warning" | "critical";
  details?: Record<string, string | number | boolean | null>;
}) {
  try {
    const supabase = createAdminClient();

    const { error } = await supabase
      .from("security_events")
      .insert({
        user_id: userId,
        event_type: event,
        severity,
        details,
      });

    if (error) {
      console.error(
        "[SECURITY] Event logging failed:",
        error.code
      );
    }
  } catch {
    console.error("[SECURITY] Event logging unavailable.");
  }
}
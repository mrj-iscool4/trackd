import "server-only";

import { createClient } from "@/lib/supabase/server";

export interface AccessStatus {
  allowed: boolean;

  reason:
    | "authentication_required"
    | "setup_required"
    | "account_restricted"
    | "maintenance"
    | "gameplay_disabled"
    | "service_unavailable"
    | null;

  message?: string;

  restriction?: {
    id: string;
    type: "suspension" | "ban";
    reason: string;
    issuedAt: string;
    expiresAt: string | null;
  };
}

export async function getGameplayAccess(): Promise<AccessStatus> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "get_my_access_status"
  );

  if (error || !data) {
    console.error("[SECURITY] Access check failed:", error);

    return {
      allowed: false,
      reason: "service_unavailable",
    };
  }

  return data as AccessStatus;
}
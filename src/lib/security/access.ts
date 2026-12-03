
import "server-only";

import { z } from "zod";

import { createClient } from "@/lib/supabase/server";

// =========================================
// ACCESS STATUS SCHEMA
// =========================================

const accessReasonSchema = z.enum([
  "authentication_required",
  "setup_required",
  "account_restricted",
  "legal_requirements_required",
  "maintenance",
  "gameplay_disabled",
  "service_unavailable",
]);

const restrictionSchema = z.object({
  id: z.string(),

  type: z.enum([
    "suspension",
    "ban",
  ]),

  reason: z.string(),

  issuedAt: z.string(),

  expiresAt: z.string().nullable(),
});

const accessStatusSchema = z.object({
  allowed: z.boolean(),

  reason: accessReasonSchema.nullable(),

  message: z.string().nullish(),

  restriction: restrictionSchema.optional(),
});

// =========================================
// TYPES
// =========================================

export interface AccessStatus {
  allowed: boolean;

  reason:
    | z.infer<typeof accessReasonSchema>
    | null;

  message?: string;

  restriction?: z.infer<
    typeof restrictionSchema
  >;
}

// =========================================
// FALLBACK
// =========================================

function unavailable(): AccessStatus {
  return {
    allowed: false,
    reason: "service_unavailable",
  };
}

// =========================================
// GAMEPLAY ACCESS
// =========================================

export async function getGameplayAccess():
  Promise<AccessStatus> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "get_my_access_status"
  );

  if (error || !data) {
    console.error(
      "[SECURITY] Access check failed:",
      error?.code
    );

    return unavailable();
  }

  const parsed = accessStatusSchema.safeParse(
    data
  );

  if (!parsed.success) {
    console.error(
      "[SECURITY] Invalid access status response"
    );

    return unavailable();
  }

  const status = parsed.data;

  if (
    (status.allowed && status.reason !== null) ||
    (!status.allowed && status.reason === null)
  ) {
    console.error(
      "[SECURITY] Inconsistent access status"
    );

    return unavailable();
  }

  if (
    status.reason === "account_restricted" &&
    !status.restriction
  ) {
    return unavailable();
  }

  return {
    allowed: status.allowed,

    reason: status.reason,

    message: status.message ?? undefined,

    restriction: status.restriction,
  };
}

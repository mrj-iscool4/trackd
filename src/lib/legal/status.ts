
import "server-only";

import { cache } from "react";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";

// =========================================
// VALIDATION
// =========================================

const legalStatusSchema = z.object({
  ageGroup: z.enum([
    "unknown",
    "under_16",
    "16_17",
    "18_plus",
  ]),

  ageAssuranceMethod: z.enum([
    "none",
    "self_declared",
    "verified",
  ]),

  ageCheckedAt: z.string().nullable(),

  minimumAge: z.number().int(),

  termsVersion: z.string(),

  privacyVersion: z.string(),

  termsAccepted: z.boolean(),

  privacyAcknowledged: z.boolean(),

  enforcementEnabled: z.boolean(),

  requirementsCompleted: z.boolean(),

  adultAgeVerified: z.boolean(),

  personalisedAdvertisingAllowed: z.boolean(),
});

export type LegalStatus = z.infer<
  typeof legalStatusSchema
>;

// =========================================
// LEGAL STATUS
// =========================================

export const getMyLegalStatus = cache(
  async (): Promise<LegalStatus | null> => {
    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "get_my_legal_status"
    );

    if (error) {
      console.error(
        "[LEGAL STATUS]",
        error.code
      );

      return null;
    }

    const parsed =
      legalStatusSchema.safeParse(data);

    if (!parsed.success) {
      console.error(
        "[LEGAL STATUS] Invalid response"
      );

      return null;
    }

    return parsed.data;
  }
);

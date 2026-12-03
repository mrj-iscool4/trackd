
import "server-only";

import { z } from "zod";

import { createClient } from
  "@/lib/supabase/server";

// =========================================
// RESTRICTION VALIDATION
// =========================================

const restrictionSchema = z.object({
  id: z.uuid(),

  type: z.enum([
    "timeout",
    "ban",
  ]),

  reason: z.string(),

  issuedAt: z.string(),

  expiresAt: z.string().nullable(),

  automated: z.boolean(),
});

// =========================================
// RESTRICTION TYPE
// =========================================

export type CommunityRestriction =
  z.infer<typeof restrictionSchema>;

// =========================================
// GET COMMUNITY RESTRICTION
// =========================================

export async function getCommunityRestriction():
  Promise<CommunityRestriction | null> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "get_my_community_restriction"
  );

  if (error) {
    console.error(
      "[COMMUNITY] Restriction retrieval failed:",
      error.code
    );

    return null;
  }

  if (data === null) {
    return null;
  }

  const result =
    restrictionSchema.safeParse(data);

  if (!result.success) {
    console.error(
      "[COMMUNITY] Invalid restriction response"
    );

    return null;
  }

  return result.data;
}

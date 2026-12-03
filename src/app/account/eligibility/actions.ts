
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { z } from "zod";

import { createClient } from "@/lib/supabase/server";

import { getMyLegalStatus } from "@/lib/legal/status";

// =========================================
// TYPES
// =========================================

export interface EligibilityState {
  error?: string;
}

// =========================================
// VALIDATION
// =========================================

const eligibilitySchema = z.object({
  ageGroup: z.enum([
    "16_17",
    "18_plus",
  ]),

  termsVersion: z.string().min(1).max(32),

  privacyVersion: z.string().min(1).max(32),

  termsAccepted: z.literal("on"),

  privacyAcknowledged: z.literal("on"),
});

const responseSchema = z.object({
  success: z.literal(true),
  requirementsCompleted: z.literal(true),
});

// =========================================
// COMPLETE ELIGIBILITY
// =========================================

export async function completeEligibility(
  _previousState: EligibilityState,
  formData: FormData
): Promise<EligibilityState> {
  const supabase = await createClient();

  // Authenticate the current user.

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/auth/login");
  }

  // Validate eligibility.

  if (formData.get("ageGroup") === "under_16") {
    return {
      error:
        "You must be at least 16 years old to use Trackd.",
    };
  }

  const parsed = eligibilitySchema.safeParse({
    ageGroup:
      formData.get("ageGroup"),

    termsVersion:
      formData.get("termsVersion"),

    privacyVersion:
      formData.get("privacyVersion"),

    termsAccepted:
      formData.get("termsAccepted"),

    privacyAcknowledged:
      formData.get("privacyAcknowledged"),
  });

  if (!parsed.success) {
    return {
      error:
        "Please confirm your age and acknowledge both policies.",
    };
  }

  // Retrieve current policy versions.

  const legalStatus = await getMyLegalStatus();

  if (!legalStatus) {
    return {
      error:
        "Account requirements are temporarily unavailable.",
    };
  }

  if (
    parsed.data.termsVersion !==
      legalStatus.termsVersion ||
    parsed.data.privacyVersion !==
      legalStatus.privacyVersion
  ) {
    return {
      error:
        "Our policies have changed. Please refresh the page and try again.",
    };
  }

  // Record private legal acceptance.

  const { data, error } = await supabase.rpc(
    "complete_legal_requirements",
    {
      p_age_group:
        parsed.data.ageGroup,

      p_terms_version:
        parsed.data.termsVersion,

      p_privacy_version:
        parsed.data.privacyVersion,

      p_terms_accepted: true,

      p_privacy_acknowledged: true,
    }
  );

  if (error) {
    console.error(
      "[LEGAL ACCEPTANCE]",
      error.code
    );

    if (
      error.message ===
      "Age eligibility requires review"
    ) {
      return {
        error:
          "Your age declaration requires review. Please contact Trackd support.",
      };
    }

    return {
      error:
        "Unable to complete your account requirements. Please try again.",
    };
  }

  const result = responseSchema.safeParse(data);

  if (!result.success) {
    return {
      error:
        "Unable to confirm your account requirements.",
    };
  }

  // Determine whether profile setup is required.

  const {
    data: profile,
    error: profileError,
  } = await supabase
    .from("profiles")
    .select("setup_completed")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return {
      error:
        "Your requirements were saved, but we could not retrieve your profile. Please refresh.",
    };
  }

  revalidatePath("/", "layout");

  if (!profile.setup_completed) {
    redirect("/account/setup");
  }

  redirect("/");
}

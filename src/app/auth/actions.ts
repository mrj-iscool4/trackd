"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { legalConfig } from "@/config/legal";
import { getMyLegalStatus } from "@/lib/legal/status";

// ─────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────

export interface AuthState {
  error?: string;
  success?: string;
}

// ─────────────────────────────────────────
// VALIDATION
// ─────────────────────────────────────────

const credentialsSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(72),
});

const registrationLegalSchema = z.object({
  ageGroup: z.enum(["16_17", "18_plus"]),

  termsAccepted: z.literal("on"),

  privacyAcknowledged: z.literal("on"),

  termsVersion: z.literal(
    legalConfig.policyVersions.terms
  ),

  privacyVersion: z.literal(
    legalConfig.policyVersions.privacy
  ),
});

const profileSchema = z.object({
  username: z.string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,24}$/),

  displayName: z.string().trim().min(1).max(32),
});

// ─────────────────────────────────────────
// REGISTER
// ─────────────────────────────────────────


export async function register(
  _previousState: AuthState,
  formData: FormData
): Promise<AuthState> {
  // =========================================
  // CREDENTIAL VALIDATION
  // =========================================

  const parsed = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: "Please enter a valid email and password.",
    };
  }

  if (
    formData.get("password") !==
    formData.get("confirmPassword")
  ) {
    return {
      error: "Your passwords do not match.",
    };
  }

  // =========================================
  // AGE ELIGIBILITY
  // =========================================

  const ageGroup = formData.get("ageGroup");

  if (ageGroup === "under_16") {
    return {
      error: `You must be at least ${legalConfig.minimumAge} years old to create a Trackd account.`,
    };
  }

  if (
    ageGroup !== "16_17" &&
    ageGroup !== "18_plus"
  ) {
    return {
      error: "Please select your age group.",
    };
  }

  // =========================================
  // LEGAL ACCEPTANCE
  // =========================================

  if (formData.get("termsAccepted") !== "on") {
    return {
      error: "You must agree to the Terms of Service.",
    };
  }

  if (
    formData.get("privacyAcknowledged") !== "on"
  ) {
    return {
      error: "Please acknowledge our Privacy Policy.",
    };
  }

  const legal = registrationLegalSchema.safeParse({
    ageGroup,

    termsAccepted:
      formData.get("termsAccepted"),

    privacyAcknowledged:
      formData.get("privacyAcknowledged"),

    termsVersion:
      formData.get("termsVersion"),

    privacyVersion:
      formData.get("privacyVersion"),
  });

  if (!legal.success) {
    return {
      error:
        "Our registration requirements may have changed. Please refresh the page and try again.",
    };
  }

  // =========================================
  // PLATFORM AVAILABILITY
  // =========================================

  const supabase = await createClient();

  const {
    data: settings,
    error: settingsError,
  } = await supabase.rpc("get_platform_settings");

  if (
    settingsError ||
    !settings ||
    typeof settings.registrationEnabled !== "boolean" ||
    typeof settings.maintenanceMode !== "boolean"
  ) {
    console.error(
      "[REGISTER] Platform settings unavailable:",
      settingsError
    );

    return {
      error: "Registration is temporarily unavailable.",
    };
  }

  if (settings.maintenanceMode) {
    return {
      error:
        "Trackd is currently undergoing maintenance. Please try again later.",
    };
  }

  if (!settings.registrationEnabled) {
    return {
      error:
        "New account registration is currently disabled.",
    };
  }

  // =========================================
  // CREATE AUTHENTICATION ACCOUNT
  // =========================================

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,

    password: parsed.data.password,

    options: {
      data: {
        trackd_age_group:
          legal.data.ageGroup,

        trackd_terms_accepted: true,

        trackd_privacy_acknowledged: true,

        trackd_terms_version:
          legal.data.termsVersion,

        trackd_privacy_version:
          legal.data.privacyVersion,
      },
    },
  });

  if (error) {
    console.error("[REGISTER]", error.code);

    if (error.status === 429) {
      return {
        error:
          "Too many requests. Please try again later.",
      };
    }

    return {
      error:
        "Unable to create your account. Please try again.",
    };
  }

  // =========================================
  // SESSION & EMAIL CONFIRMATION
  // =========================================

  if (data.session) {
    revalidatePath("/", "layout");

    redirect("/account/setup");
  }

  return {
    success:
      "Check your inbox for a confirmation email from Trackd.",
  };
}


// ─────────────────────────────────────────
// LOGIN
// ─────────────────────────────────────────


export async function login(
  _previousState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const parsed = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: "Please enter valid login credentials.",
    };
  }

  const supabase = await createClient();

  const { data, error } =
    await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

  if (error || !data.user) {
    return {
      error:
        "Incorrect credentials or an unconfirmed email address.",
    };
  }

  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("setup_completed")
      .eq("id", data.user.id)
      .single();

  if (profileError || !profile) {
    return {
      error: "Unable to retrieve your profile.",
    };
  }

  revalidatePath("/", "layout");

  // Check current legal requirements.

  const legalStatus = await getMyLegalStatus();

  if (
    !legalStatus ||
    !legalStatus.requirementsCompleted
  ) {
    redirect("/account/eligibility");
  }

  // Check whether profile setup is required.

  if (!profile.setup_completed) {
    redirect("/account/setup");
  }

  redirect("/");
}


// ─────────────────────────────────────────
// LOGOUT
// ─────────────────────────────────────────

export async function logout() {
  const supabase = await createClient();

  const { error } = await supabase.auth.signOut({
    scope: "local",
  });

  if (error) {
    throw new Error("Unable to sign out.");
  }

  revalidatePath("/", "layout");
  redirect("/");
}

// ─────────────────────────────────────────
// ACCOUNT SETUP
// ─────────────────────────────────────────

export async function completeSetup(
  _previousState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const parsed = profileSchema.safeParse({
    username: formData.get("username"),
    displayName: formData.get("displayName"),
  });

  if (!parsed.success) {
    return {
      error:
        "Please enter a valid username and display name.",
    };
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { error } = await supabase.rpc(
    "complete_account_setup",
    {
      p_username: parsed.data.username,
      p_display_name: parsed.data.displayName,
    }
  );

  if (error) {
    if (error.code === "23505") {
      return {
        error: "This username is already taken.",
      };
    }

    return {
      error: "Unable to complete your account setup.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/");
}
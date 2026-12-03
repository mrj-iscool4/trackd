"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";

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

  const supabase = await createClient();

  // ── Platform registration availability ──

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

  // ── Create authentication account ──

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    console.error("[REGISTER]", error.code);

    if (error.status === 429) {
      return {
        error: "Too many requests. Please try again later.",
      };
    }

    return {
      error: "Unable to create your account. Please try again.",
    };
  }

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

  if (profileError) {
    return {
      error: "Unable to retrieve your profile.",
    };
  }

  revalidatePath("/", "layout");

  if (!profile?.setup_completed) {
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
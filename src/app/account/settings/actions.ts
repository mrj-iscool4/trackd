"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getGameplayAccess } from "@/lib/security/access";

export interface SettingsState {
  error?: string;
  success?: string;
}

const profileSchema = z.object({
  username: z.string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,24}$/),

  displayName: z.string()
    .trim()
    .min(1)
    .max(32),

  bio: z.string()
    .trim()
    .max(250),
});

// UPDATE PROFILE

export async function updateProfile(
  _previousState: SettingsState,
  formData: FormData
): Promise<SettingsState> {
  const parsed = profileSchema.safeParse({
    username: formData.get("username"),
    displayName: formData.get("displayName"),
    bio: formData.get("bio") ?? "",
  });

  if (!parsed.success) {
    return {
      error: "Please check your profile information.",
    };
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      error: "You must be signed in.",
    };
  }

  const access = await getGameplayAccess();
  if (!access.allowed) {
    return { error: "Account settings are temporarily unavailable." };
  }

  const { data: previousProfile } = await supabase
    .from("profiles")
    .select("username, setup_completed")
    .eq("id", user.id)
    .single();

  if (!previousProfile?.setup_completed) {
    return {
      error: "Complete your account setup first.",
    };
  }

  const { data, error } = await supabase
    .from("profiles")
    .update({
      username: parsed.data.username,
      display_name: parsed.data.displayName,
      bio: parsed.data.bio || null,
    })
    .eq("id", user.id)
    .select("id")
    .single();

  if (error || !data) {
    if (error?.code === "23505") {
      return {
        error: "That username is already taken.",
      };
    }

    return {
      error: "Unable to save your profile.",
    };
  }

  revalidatePath("/", "layout");
  revalidatePath("/account/settings");
  revalidatePath(`/profile/${previousProfile.username}`);
  revalidatePath(`/profile/${parsed.data.username}`);

  return {
    success: "Your profile has been updated.",
  };
}

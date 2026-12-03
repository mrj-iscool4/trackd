"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { getGameplayAccess } from "@/lib/security/access";

export interface TitleActionState {
  error?: string;
  success?: string;
}

const titleSchema = z.string()
  .min(1)
  .max(100)
  .regex(/^[a-zA-Z0-9_-]+$/);

export async function setEquippedTitle(
  titleId: string | null
): Promise<TitleActionState> {
  if (
    titleId !== null &&
    !titleSchema.safeParse(titleId).success
  ) {
    return {
      error: "Invalid title.",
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

  const { data: profile } = await supabase
    .from("profiles")
    .select("username, setup_completed")
    .eq("id", user.id)
    .single();

  if (!profile?.setup_completed) {
    return {
      error: "Complete your account setup first.",
    };
  }

  const { error } = await supabase.rpc(
    "equip_title",
    {
      p_title_id: titleId,
    }
  );

  if (error) {
    return {
      error: titleId
        ? "Unable to equip this title. Make sure you own it."
        : "Unable to unequip your title.",
    };
  }

  revalidatePath("/", "layout");
  revalidatePath("/account/titles");
  revalidatePath(`/profile/${profile.username}`);

  return {
    success: titleId
      ? "Title equipped successfully."
      : "Title unequipped successfully.",
  };
}

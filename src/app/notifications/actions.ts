"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

import type {
  NotificationPreferences,
  NotificationActionResult,
} from "@/types/notification";

export async function markNotificationRead(
  id: string
): Promise<NotificationActionResult> {

  if (!z.uuid().safeParse(id).success) {
    return {
      success: false,
      message: "Invalid notification.",
    };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "mark_notification_read",
    {
      p_notification_id: id,
    }
  );

  if (error || data !== true) {
    return {
      success: false,
      message: "Unable to update notification.",
    };
  }

  revalidatePath("/notifications");

  return {
    success: true,
    message: "Notification marked as read.",
  };
}

export async function markAllNotificationsRead():
  Promise<NotificationActionResult> {

  const supabase = await createClient();

  const { error } = await supabase.rpc(
    "mark_all_notifications_read"
  );

  if (error) {
    return {
      success: false,
      message: "Unable to update notifications.",
    };
  }

  revalidatePath("/notifications");

  return {
    success: true,
    message: "All notifications marked as read.",
  };
}

const preferencesSchema = z.object({
  achievements: z.boolean(),
  seasons: z.boolean(),
  dailyReminders: z.boolean(),
  progression: z.boolean(),
});

export async function saveNotificationPreferences(
  input: NotificationPreferences
): Promise<NotificationActionResult> {

  const parsed = preferencesSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid preferences.",
    };
  }

  const supabase = await createClient();

  const { error } = await supabase.rpc(
    "update_notification_preferences",
    {
      p_achievements: parsed.data.achievements,
      p_seasons: parsed.data.seasons,
      p_daily_reminders: parsed.data.dailyReminders,
      p_progression: parsed.data.progression,
    }
  );

  if (error) {
    return {
      success: false,
      message: "Unable to save preferences.",
    };
  }

  revalidatePath("/notifications");

  return {
    success: true,
    message: "Preferences saved.",
  };
}
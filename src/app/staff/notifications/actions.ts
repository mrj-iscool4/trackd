"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

import type {
  NotificationActionResult,
} from "@/types/notification";

const notificationSchema = z.object({

  title: z.string().trim().min(1).max(100),

  message: z.string().trim().min(1).max(2000),

  category: z.enum([
    "announcement",
    "information",
    "maintenance",
    "warning",
    "update",
    "event",
  ]),

  priority: z.enum([
    "normal",
    "important",
    "urgent",
  ]),

  audience: z.enum([
    "all",
    "player",
    "verified",
    "staff",
  ]),

  username: z.string().trim().max(32).optional(),

  deliverAt: z.iso.datetime().nullable(),

  actionUrl: z.enum([
    "/",
    "/play",
    "/leaderboards",
    "/seasons",
    "/hall-of-fame",
    "/account/titles",
    "/notifications",
  ]).nullable(),

}).refine(
  (value) =>
    value.audience !== "player" ||
    Boolean(
      value.username &&
      /^[a-z0-9_]{3,32}$/i.test(value.username)
    ),
  {
    message: "A valid player username is required.",
  }
);

export type SendNotificationInput =
  z.infer<typeof notificationSchema>;

async function getStaffClient() {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "can_manage_notifications"
  );

  return !error && data === true
    ? supabase
    : null;
}

export async function sendNotification(
  input: SendNotificationInput
): Promise<NotificationActionResult> {

  const parsed = notificationSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid notification details.",
    };
  }

  const supabase = await getStaffClient();

  if (!supabase) {
    return {
      success: false,
      message: "Permission denied.",
    };
  }

  const notification = parsed.data;

  const { data, error } = await supabase.rpc(
    "admin_send_notification",
    {
      p_title: notification.title,
      p_message: notification.message,
      p_category: notification.category,
      p_priority: notification.priority,
      p_audience: notification.audience,
      p_username: notification.username || null,
      p_deliver_at: notification.deliverAt,
      p_action_url: notification.actionUrl,
    }
  );

  if (error || !data || data.success !== true) {
    console.error(
      "[NOTIFICATIONS] Send failed:",
      error
    );

    return {
      success: false,
      message: error?.message === "No eligible recipients"
        ? "No eligible recipients found."
        : "Unable to send notification. Check the recipients and delivery date.",
    };
  }

  revalidatePath("/staff/notifications");
  revalidatePath("/notifications");

  return {
    success: true,

    message:
      `${data.scheduled ? "Scheduled" : "Sent"} notification ` +
      `for ${data.recipients} player(s).`,
  };
}

export async function retractNotification(
  id: string
): Promise<NotificationActionResult> {

  if (!z.uuid().safeParse(id).success) {
    return {
      success: false,
      message: "Invalid notification.",
    };
  }

  const supabase = await getStaffClient();

  if (!supabase) {
    return {
      success: false,
      message: "Permission denied.",
    };
  }

  const { data, error } = await supabase.rpc(
    "admin_retract_notification",
    {
      p_notification_id: id,
    }
  );

  if (error || data !== true) {
    return {
      success: false,
      message: "Unable to retract notification.",
    };
  }

  revalidatePath("/staff/notifications");
  revalidatePath("/notifications");

  return {
    success: true,
    message: "Notification retracted successfully.",
  };
}
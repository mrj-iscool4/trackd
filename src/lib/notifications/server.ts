import "server-only";

import { cache } from "react";

import { createClient } from "@/lib/supabase/server";

import type {
  NotificationData,
  NotificationPreferences,
  AdminNotification,
} from "@/types/notification";

export const getNotifications = cache(
  async (
    limit = 30,
    offset = 0,
    unreadOnly = false
  ): Promise<NotificationData> => {

    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "get_my_notifications",
      {
        p_limit: limit,
        p_offset: offset,
        p_unread_only: unreadOnly,
      }
    );

    if (error || !data) {
      throw new Error("Unable to retrieve notifications.");
    }

    return data as NotificationData;
  }
);

export const getNotificationPreferences = cache(
  async (): Promise<NotificationPreferences> => {

    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "get_notification_preferences"
    );

    if (error || !data) {
      throw new Error("Unable to retrieve preferences.");
    }

    return data as NotificationPreferences;
  }
);

export const canManageNotifications = cache(
  async (): Promise<boolean> => {

    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "can_manage_notifications"
    );

    return !error && data === true;
  }
);

export const getAdminNotifications = cache(
  async (
    limit = 50,
    offset = 0
  ): Promise<AdminNotification[]> => {

    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "admin_get_notifications",
      {
        p_limit: limit,
        p_offset: offset,
      }
    );

    if (error) {
      throw new Error("Unable to retrieve notification history.");
    }

    return (data ?? []) as AdminNotification[];
  }
);
import "server-only";

import { cache } from "react";
import { connection } from "next/server";

import { createClient } from "@/lib/supabase/server";

import type {
  NotificationData,
  NotificationPreferences,
  AdminNotification,
} from "@/types/notification";

// ─────────────────────────────────────────
// PLAYER NOTIFICATIONS
// ─────────────────────────────────────────

export const getNotifications = cache(
  async (
    limit = 30,
    offset = 0,
    unreadOnly = false
  ): Promise<NotificationData> => {
    await connection();

    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "get_my_notifications",
      {
        p_limit: limit,
        p_offset: offset,
        p_unread_only: unreadOnly,
      }
    );

    if (error) {
      console.error("[NOTIFICATIONS] Database error:", {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      });

      throw new Error("Unable to retrieve notifications.");
    }

    if (!data) {
      console.error("[NOTIFICATIONS] Empty RPC response.");

      throw new Error("No notification data returned.");
    }

    return data as NotificationData;
  }
);

// ─────────────────────────────────────────
// NOTIFICATION PREFERENCES
// ─────────────────────────────────────────

export const getNotificationPreferences = cache(
  async (): Promise<NotificationPreferences> => {
    await connection();

    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "get_notification_preferences"
    );

    if (error || !data) {
      console.error(
        "[NOTIFICATIONS] Preferences error:",
        error
      );

      throw new Error("Unable to retrieve preferences.");
    }

    return data as NotificationPreferences;
  }
);

// ─────────────────────────────────────────
// STAFF PERMISSIONS
// ─────────────────────────────────────────

export const canManageNotifications = cache(
  async (): Promise<boolean> => {
    await connection();

    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "can_manage_notifications"
    );

    if (error) {
      console.error(
        "[NOTIFICATIONS] Permission check failed:",
        error
      );

      return false;
    }

    return data === true;
  }
);

// ─────────────────────────────────────────
// ADMINISTRATION HISTORY
// ─────────────────────────────────────────

export const getAdminNotifications = cache(
  async (
    limit = 50,
    offset = 0
  ): Promise<AdminNotification[]> => {
    await connection();

    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "admin_get_notifications",
      {
        p_limit: limit,
        p_offset: offset,
      }
    );

    if (error) {
      console.error(
        "[NOTIFICATIONS] Administration history error:",
        error
      );

      throw new Error(
        "Unable to retrieve notification history."
      );
    }

    return (data ?? []) as AdminNotification[];
  }
);
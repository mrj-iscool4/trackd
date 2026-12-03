
"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

import {
  consumeRateLimit,
  type RateLimitAction,
} from "@/lib/security/rate-limit";

import { logSecurityEvent } from "@/lib/security/events";

import type {
  NotificationActionResult,
} from "@/types/notification";

// ─────────────────────────────────────────
// VALIDATION
// ─────────────────────────────────────────

const notificationSchema = z.object({

  requestId: z.uuid(),

  title: z.string()
    .trim()
    .min(1)
    .max(100),

  message: z.string()
    .trim()
    .min(1)
    .max(2000),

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

  username: z.string()
    .trim()
    .toLowerCase()
    .max(32)
    .optional(),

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
      /^[a-z0-9_]{3,32}$/.test(value.username)
    ),
  {
    message: "A valid player username is required.",
    path: ["username"],
  }
);

const notificationResponseSchema = z.object({
  success: z.literal(true),
  notificationId: z.uuid(),
  recipients: z.number().int().nonnegative(),
  scheduled: z.boolean(),
  duplicate: z.boolean(),
  retracted: z.boolean(),
}).refine(
  (value) => value.duplicate || value.recipients > 0,
  {
    message: "Invalid notification recipient count.",
    path: ["recipients"],
  }
);

export type SendNotificationInput =
  z.infer<typeof notificationSchema>;

// ─────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────

type NotificationAuthorisation =
  | {
      allowed: true;
      supabase: Awaited<ReturnType<typeof createClient>>;
      userId: string;
    }
  | {
      allowed: false;
      message: string;
    };

// ─────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────

function failure(
  message: string
): NotificationActionResult {
  return {
    success: false,
    message,
  };
}

function refreshNotificationPages() {
  try {
    revalidatePath("/staff/notifications");
    revalidatePath("/notifications");
    revalidatePath("/staff/manage/audit");
  } catch (error) {
    console.error(
      "[NOTIFICATIONS] Page refresh failed:",
      error
    );
  }
}

// ─────────────────────────────────────────
// STAFF AUTHORISATION
// ─────────────────────────────────────────

async function authoriseNotificationAction(
  action: Extract<
    RateLimitAction,
    "notifications.broadcast" | "admin.mutation"
  >
): Promise<NotificationAuthorisation> {
  try {

    const supabase = await createClient();

    // Authentication

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        allowed: false,
        message: "Authentication required.",
      };
    }

    // Distributed rate limiting

    const rateLimit = await consumeRateLimit(action);

    if (!rateLimit.allowed) {

      const retryAfter = Math.max(
        1,
        Math.ceil(rateLimit.retryAfter || 60)
      );

      return {
        allowed: false,
        message:
          `Too many notification requests. Try again in ${retryAfter} seconds.`,
      };

    }

    // Notification management permission

    const {
      data: allowed,
      error: permissionError,
    } = await supabase.rpc(
      "can_manage_notifications"
    );

    if (permissionError) {

      console.error(
        "[NOTIFICATIONS] Permission check failed:",
        permissionError.code
      );

      return {
        allowed: false,
        message: "Unable to verify your permissions.",
      };

    }

    if (allowed !== true) {

      await logSecurityEvent({
        userId: user.id,
        event: "permission_denied",

        details: {
          action,
          permission: "notifications.manage",
        },
      });

      return {
        allowed: false,
        message:
          "You do not have permission to manage notifications.",
      };

    }

    return {
      allowed: true,
      supabase,
      userId: user.id,
    };

  } catch (error) {

    console.error(
      "[NOTIFICATIONS] Authorisation failed:",
      error
    );

    return {
      allowed: false,
      message:
        "Notification management is temporarily unavailable.",
    };

  }
}

// ─────────────────────────────────────────
// SAFE DATABASE ERRORS
// ─────────────────────────────────────────

const SAFE_DATABASE_ERRORS = new Map<string, string>([

  [
    "No eligible recipients",
    "No eligible recipients found.",
  ],

  [
    "Permission denied",
    "Permission denied.",
  ],

  [
    "Invalid notification content",
    "Invalid notification content.",
  ],

  [
    "Invalid notification category",
    "Invalid notification category.",
  ],

  [
    "Invalid priority",
    "Invalid notification priority.",
  ],

  [
    "Invalid audience",
    "Invalid notification audience.",
  ],

  [
    "Invalid notification priority",
    "Invalid notification priority.",
  ],

  [
    "Invalid notification audience",
    "Invalid notification audience.",
  ],

  [
    "Player not found",
    "The selected player could not be found.",
  ],

  [
    "Player username required",
    "A valid player username is required.",
  ],

  [
    "Invalid delivery date",
    "The delivery date must be in the future and no more than 365 days ahead.",
  ],

  [
    "Invalid notification link",
    "The selected notification link is invalid.",
  ],

  [
    "Notification request ID is required",
    "The notification request is invalid.",
  ],

  [
    "Request ID has already been used",
    "This request ID belongs to a different notification. Check notification history before starting a new submission.",
  ],

  [
    "Administrative rate limit exceeded. Try again shortly.",
    "Too many administrative requests. Please try again shortly.",
  ],

]);

function getSafeDatabaseError(
  message: string
): string {

  return SAFE_DATABASE_ERRORS.get(message) ??
    "Unable to confirm notification delivery. Check notification history and retry the same request.";

}

// ─────────────────────────────────────────
// SEND OR SCHEDULE NOTIFICATION
// ─────────────────────────────────────────

export async function sendNotification(
  input: SendNotificationInput
): Promise<NotificationActionResult> {

  // Validate submitted details

  const parsed = notificationSchema.safeParse(input);

  if (!parsed.success) {

    return failure(
      "Invalid notification details or request ID."
    );

  }

  const notification = parsed.data;

  // Delivery date limits are enforced by the database.
  // Do not reject an expired delivery date here because
  // an existing scheduled request may be retried.

  // Authorise broadcast

  const access = await authoriseNotificationAction(
    "notifications.broadcast"
  );

  if (!access.allowed) {
    return failure(access.message);
  }

  try {

    // Execute idempotent database function

    const { data, error } = await access.supabase.rpc(
      "admin_send_notification",
      {
        p_title: notification.title,

        p_message: notification.message,

        p_category: notification.category,

        p_priority: notification.priority,

        p_audience: notification.audience,

        p_username:
          notification.audience === "player"
            ? notification.username || null
            : null,

        p_deliver_at: notification.deliverAt,

        p_action_url: notification.actionUrl,

        p_request_id: notification.requestId,
      }
    );

    // Database error handling

    if (error) {

      console.error(
        "[NOTIFICATIONS] Send failed:",
        {
          code: error.code,
          message: error.message,
        }
      );

      if (error.code === "42501") {

        await logSecurityEvent({
          userId: access.userId,
          event: "permission_denied",

          details: {
            action: "notifications.broadcast",
            source: "database",
          },
        });

      }

      return failure(
        getSafeDatabaseError(error.message)
      );

    }

    // Validate database response

    const result =
      notificationResponseSchema.safeParse(data);

    if (!result.success) {

      console.error(
        "[NOTIFICATIONS] Unconfirmed broadcast response."
      );

      return failure(
        "Unable to confirm delivery. Check notification history before retrying the same request."
      );

    }

    const notificationResult = result.data;

    refreshNotificationPages();

    const recipients =
      notificationResult.recipients;

    const formattedRecipients =
      recipients.toLocaleString("en-GB");

    const recipientLabel =
      recipients === 1 ? "player" : "players";

    // Previously accepted, subsequently retracted request

    if (notificationResult.retracted) {

      return {
        success: true,
        message:
          "This notification was previously created and has since been retracted. No new notification was sent.",
      };

    }

    // Duplicate request

    if (notificationResult.duplicate) {

      return {
        success: true,

        message: notificationResult.scheduled
          ? `This notification is already scheduled for ${formattedRecipients} ${recipientLabel}. No duplicate was created.`
          : `This notification was already created for ${formattedRecipients} ${recipientLabel}. No duplicate was created.`,
      };

    }

    // Successfully created notification

    return {
      success: true,

      message:
        `${notificationResult.scheduled ? "Scheduled" : "Sent"} ` +
        `notification for ${formattedRecipients} ${recipientLabel}.`,
    };

  } catch (error) {

    console.error(
      "[NOTIFICATIONS] Unexpected broadcast failure:",
      error instanceof Error
        ? error.name
        : "Unknown error"
    );

    return failure(
      "Unable to confirm delivery. Check notification history and retry using the same request."
    );

  }
}

// ─────────────────────────────────────────
// RETRACT NOTIFICATION
// ─────────────────────────────────────────

export async function retractNotification(
  id: string
): Promise<NotificationActionResult> {

  // Validate notification identifier

  const parsedId = z.uuid().safeParse(id);

  if (!parsedId.success) {

    return failure(
      "Invalid notification."
    );

  }

  // Authorise administrative mutation

  const access = await authoriseNotificationAction(
    "admin.mutation"
  );

  if (!access.allowed) {
    return failure(access.message);
  }

  try {

    // Execute protected database function

    const { data, error } = await access.supabase.rpc(
      "admin_retract_notification",
      {
        p_notification_id: parsedId.data,
      }
    );

    if (error) {

      console.error(
        "[NOTIFICATIONS] Retraction failed:",
        {
          code: error.code,
          message: error.message,
        }
      );

      if (error.code === "42501") {

        await logSecurityEvent({
          userId: access.userId,
          event: "permission_denied",

          details: {
            action: "notifications.retract",
            source: "database",
          },
        });

      }

      return failure(
        SAFE_DATABASE_ERRORS.get(error.message) ??
        "Unable to retract notification."
      );

    }

    if (data !== true) {

      return failure(
        "This notification could not be retracted. It may already have been removed."
      );

    }

    refreshNotificationPages();

    return {
      success: true,
      message: "Notification retracted successfully.",
    };

  } catch (error) {

    console.error(
      "[NOTIFICATIONS] Unexpected retraction failure:",
      error instanceof Error
        ? error.name
        : "Unknown error"
    );

    return failure(
      "Unable to confirm retraction. Refresh notification history before retrying."
    );

  }
}

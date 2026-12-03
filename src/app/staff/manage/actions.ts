"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

import { consumeRateLimit } from "@/lib/security/rate-limit";
import { logSecurityEvent } from "@/lib/security/events";

// ─────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────

export interface StaffActionState {
  success: boolean;
  message: string;
}

// ─────────────────────────────────────────
// VALIDATION
// ─────────────────────────────────────────

const uuid = z.uuid();

const reasonSchema = z.string()
  .trim()
  .min(5)
  .max(500);

const titleId = z.string()
  .regex(/^[a-z0-9_]{3,64}$/);

const roleSchema = z.enum([
  "member",
  "moderator",
  "developer",
  "administrator",
]);

const staffRoleSchema = z.enum([
  "administrator",
  "developer",
  "moderator",
]);

const restrictionSchema = z.enum([
  "suspension",
  "ban",
]);

const actionSchema = z.enum([
  "restrict",
  "revokeRestriction",
  "role",
  "verification",
  "xp",
  "playerTitle",
  "saveTitle",
  "track",
  "permission",
  "settings",
]);

const permissionSchema = z.enum([
  "dashboard.view",
  "players.view",
  "moderation.suspend",
  "moderation.ban",
  "moderation.revoke",
  "xp.manage",
  "titles.award",
  "verification.manage",
  "audit.view",
  "health.view",
]);

type StaffAction = z.infer<typeof actionSchema>;

// ─────────────────────────────────────────
// ACTION PERMISSIONS
// ─────────────────────────────────────────

const ACTION_PERMISSIONS: Record<
  Exclude<StaffAction, "restrict">,
  string
> = {
  revokeRestriction: "moderation.revoke",
  role: "staff.manage",
  verification: "verification.manage",
  xp: "xp.manage",
  playerTitle: "titles.award",
  saveTitle: "titles.manage",
  track: "music.manage",
  permission: "staff.manage",
  settings: "settings.manage",
};

function getRequiredPermission(
  action: StaffAction,
  form: FormData
): string {
  if (action === "restrict") {
    const type = restrictionSchema.parse(
      form.get("type")
    );

    return type === "ban"
      ? "moderation.ban"
      : "moderation.suspend";
  }

  return ACTION_PERMISSIONS[action];
}

// ─────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────

function failure(
  message: string
): StaffActionState {
  return {
    success: false,
    message,
  };
}

function booleanValue(
  form: FormData,
  key: string
): boolean {
  const value = form.get(key);

  // Unchecked HTML checkboxes are absent.

  if (value === null) {
    return false;
  }

  return z.enum([
    "true",
    "false",
  ]).parse(value) === "true";
}

function requiredBoolean(
  form: FormData,
  key: string
): boolean {
  return z.enum([
    "true",
    "false",
  ]).parse(form.get(key)) === "true";
}

// ─────────────────────────────────────────
// SAFE DATABASE ERRORS
// ─────────────────────────────────────────

const SAFE_DATABASE_ERRORS = new Set([
  "Permission denied",
  "Invalid target",
  "Cannot manage this account",
  "A valid reason is required",
  "Player already has an active restriction",
  "Invalid suspension duration",
  "Moderators may suspend for up to 7 days",
  "Restriction not found",
  "Invalid role",
  "Invalid XP adjustment",
  "Player statistics not found",
  "XP cannot be negative",
  "Title not found",
  "Earned titles are protected",
  "Invalid title details",
  "Invalid title request",
  "Invalid track update",
  "Track belongs to a current or future challenge",
  "Invalid or protected permission",
  "Invalid staff role",
  "Invalid platform settings",
]);

function getSafeError(message: string): string {
  return SAFE_DATABASE_ERRORS.has(message)
    ? message
    : "Action rejected. Check your permissions and submitted values.";
}

// ─────────────────────────────────────────
// ADMINISTRATIVE SERVER ACTION
// ─────────────────────────────────────────

export async function executeStaffAction(
  _previous: StaffActionState,
  form: FormData
): Promise<StaffActionState> {
  try {
    const supabase = await createClient();

    // ─────────────────────────────────────
    // AUTHENTICATION
    // ─────────────────────────────────────

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return failure(
        "Authentication required."
      );
    }

    // ─────────────────────────────────────
    // STAFF ACCESS
    // ─────────────────────────────────────

    const {
      data: allowed,
      error: permissionError,
    } = await supabase.rpc(
      "has_staff_permission",
      {
        p_permission: "dashboard.view",
      }
    );

    if (permissionError || allowed !== true) {
      return failure(
        "Permission denied."
      );
    }

    // ─────────────────────────────────────
    // DISTRIBUTED RATE LIMIT
    // ─────────────────────────────────────

    const rateLimit = await consumeRateLimit(
      "admin.mutation"
    );

    if (!rateLimit.allowed) {
      const retryAfter = Math.max(
        1,
        Math.ceil(rateLimit.retryAfter || 60)
      );

      return failure(
        `Too many administrative requests. Try again in ${retryAfter} seconds.`
      );
    }

    // ─────────────────────────────────────
    // VALIDATE ACTION
    // ─────────────────────────────────────

    const actionResult = actionSchema.safeParse(
      form.get("action")
    );

    if (!actionResult.success) {
      return failure(
        "Unknown administrative action."
      );
    }

    const action = actionResult.data;

    // ─────────────────────────────────────
    // ACTION-SPECIFIC AUTHORISATION
    // ─────────────────────────────────────

    const permission = getRequiredPermission(
      action,
      form
    );

    const {
      data: actionAllowed,
      error: actionPermissionError,
    } = await supabase.rpc(
      "has_staff_permission",
      {
        p_permission: permission,
      }
    );

    if (actionPermissionError) {
      console.error(
        "[STAFF] Permission check failed:",
        actionPermissionError.code
      );

      return failure(
        "Administrative permissions could not be verified."
      );
    }

    if (actionAllowed !== true) {
      await logSecurityEvent({
        userId: user.id,
        event: "permission_denied",

        details: {
          action,
          permission,
        },
      });

      return failure(
        "You do not have permission to perform this action."
      );
    }

    // ─────────────────────────────────────
    // EXECUTE AUTHORISED ACTION
    // ─────────────────────────────────────

    let result;

    switch (action) {

      // ── Suspend or ban player ──

      case "restrict": {
        const type = restrictionSchema.parse(
          form.get("type")
        );

        result = await supabase.rpc(
          "admin_restrict_player",
          {
            p_user_id: uuid.parse(
              form.get("userId")
            ),

            p_type: type,

            p_reason: reasonSchema.parse(
              form.get("reason")
            ),

            p_hours:
              type === "suspension"
                ? z.coerce.number()
                    .int()
                    .min(1)
                    .max(8760)
                    .parse(form.get("hours"))
                : null,
          }
        );

        break;
      }

      // ── Remove restriction ──

      case "revokeRestriction": {
        result = await supabase.rpc(
          "admin_revoke_restriction",
          {
            p_restriction_id: uuid.parse(
              form.get("restrictionId")
            ),

            p_reason: reasonSchema.parse(
              form.get("reason")
            ),
          }
        );

        break;
      }

      // ── Change account role ──

      case "role": {
        result = await supabase.rpc(
          "admin_set_player_role",
          {
            p_user_id: uuid.parse(
              form.get("userId")
            ),

            p_role: roleSchema.parse(
              form.get("role")
            ),

            p_reason: reasonSchema.parse(
              form.get("reason")
            ),
          }
        );

        break;
      }

      // ── Account verification ──

      case "verification": {
        result = await supabase.rpc(
          "admin_set_verification",
          {
            p_user_id: uuid.parse(
              form.get("userId")
            ),

            p_verified: requiredBoolean(
              form,
              "verified"
            ),

            p_reason: reasonSchema.parse(
              form.get("reason")
            ),
          }
        );

        break;
      }

      // ── Lifetime XP adjustment ──

      case "xp": {
        const amount = z.coerce.number()
          .int()
          .min(-1000000)
          .max(1000000)
          .refine((value) => value !== 0)
          .parse(form.get("amount"));

        result = await supabase.rpc(
          "admin_adjust_xp",
          {
            p_user_id: uuid.parse(
              form.get("userId")
            ),

            p_amount: amount,

            p_reason: reasonSchema.parse(
              form.get("reason")
            ),

            p_request_id: uuid.parse(
              form.get("requestId")
            ),
          }
        );

        break;
      }

      // ── Award or revoke player title ──

      case "playerTitle": {
        result = await supabase.rpc(
          "admin_manage_player_title",
          {
            p_user_id: uuid.parse(
              form.get("userId")
            ),

            p_title_id: titleId.parse(
              form.get("titleId")
            ),

            p_award: requiredBoolean(
              form,
              "award"
            ),

            p_reason: reasonSchema.parse(
              form.get("reason")
            ),
          }
        );

        break;
      }

      // ── Create or edit title ──

      case "saveTitle": {
        result = await supabase.rpc(
          "admin_save_title",
          {
            p_id: titleId.parse(
              form.get("titleId")
            ),

            p_name: z.string()
              .trim()
              .min(1)
              .max(64)
              .parse(form.get("name")),

            p_description: z.string()
              .trim()
              .max(300)
              .parse(form.get("description")),

            p_rarity: z.string()
              .min(1)
              .max(50)
              .parse(form.get("rarity")),

            p_color: z.string()
              .regex(/^#[a-f0-9]{6}$/i)
              .parse(form.get("color")),

            p_icon: z.string()
              .regex(/^[a-z0-9-]{1,50}$/)
              .parse(form.get("icon")),

            p_hidden: booleanValue(
              form,
              "hidden"
            ),
          }
        );

        break;
      }

      // ── Track availability ──

      case "track": {
        result = await supabase.rpc(
          "admin_set_track_enabled",
          {
            p_track_id: uuid.parse(
              form.get("trackId")
            ),

            p_enabled: requiredBoolean(
              form,
              "enabled"
            ),

            p_reason: reasonSchema.parse(
              form.get("reason")
            ),
          }
        );

        break;
      }

      // ── Staff permission management ──

      case "permission": {
        result = await supabase.rpc(
          "admin_set_staff_permission",
          {
            p_role: staffRoleSchema.parse(
              form.get("role")
            ),

            p_permission: permissionSchema.parse(
              form.get("permission")
            ),

            p_enabled: requiredBoolean(
              form,
              "enabled"
            ),
          }
        );

        break;
      }

      // ── Global platform settings ──

      case "settings": {
        result = await supabase.rpc(
          "admin_update_platform_settings",
          {
            p_maintenance: booleanValue(
              form,
              "maintenance"
            ),

            p_message: z.string()
              .trim()
              .min(1)
              .max(500)
              .parse(form.get("message")),

            p_registration: booleanValue(
              form,
              "registration"
            ),

            p_gameplay: booleanValue(
              form,
              "gameplay"
            ),
          }
        );

        break;
      }
    }

    // ─────────────────────────────────────
    // DATABASE ERROR HANDLING
    // ─────────────────────────────────────

    if (result.error) {
      console.error(
        "[STAFF] Action failed:",
        {
          action,
          code: result.error.code,
          message: result.error.message,
        }
      );

      if (result.error.code === "42501") {
        await logSecurityEvent({
          userId: user.id,
          event: "permission_denied",

          details: {
            action,
            permission,
            source: "database",
          },
        });
      }

      return failure(
        getSafeError(result.error.message)
      );
    }

    // ─────────────────────────────────────
    // VALIDATE RPC RESPONSE
    // ─────────────────────────────────────

    const validResult =
      action === "restrict"
        ? uuid.safeParse(result.data).success
        : action === "xp"
          ? (
              result.data !== null &&
              typeof result.data === "object" &&
              result.data.success === true
            )
          : result.data === true;

    if (!validResult) {
      console.error(
        "[STAFF] Unconfirmed action response:",
        action
      );

      return failure(
        "The action could not be confirmed. Refresh before retrying."
      );
    }

    // ─────────────────────────────────────
    // REFRESH AFFECTED PAGES
    // ─────────────────────────────────────

    try {
      revalidatePath("/staff/manage", "layout");
      revalidatePath("/leaderboards");
      revalidatePath("/profile/[username]", "page");
      revalidatePath("/account/titles");

      if (
        action === "settings" ||
        action === "restrict" ||
        action === "revokeRestriction" ||
        action === "role" ||
        action === "permission"
      ) {
        revalidatePath("/", "layout");
      }

    } catch (error) {
      console.error(
        "[STAFF] Page refresh failed:",
        error
      );

      return {
        success: true,
        message:
          "Action completed. Refresh the page to see the changes.",
      };
    }

    // ─────────────────────────────────────
    // SUCCESS
    // ─────────────────────────────────────

    return {
      success: true,
      message: "Administrative action completed.",
    };

  } catch (error) {
    if (error instanceof z.ZodError) {
      return failure(
        "Invalid or incomplete administrative details."
      );
    }

    console.error(
      "[STAFF] Unexpected action failure:",
      error instanceof Error
        ? error.name
        : "Unknown error"
    );

    return failure(
      "Unable to confirm the action. Refresh before retrying."
    );
  }
}
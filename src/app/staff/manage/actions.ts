"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

export interface StaffActionState {
  success: boolean;
  message: string;
}

const uuid = z.uuid();

const reasonSchema = z.string().trim().min(5).max(500);

const titleId = z.string().regex(/^[a-z0-9_]{3,64}$/);

const roleSchema = z.enum([
  "member",
  "moderator",
  "developer",
  "administrator",
]);

function booleanValue(form: FormData, key: string) {
  return form.get(key) === "true";
}

export async function executeStaffAction(
  _previous: StaffActionState,
  form: FormData
): Promise<StaffActionState> {
  const supabase = await createClient();

  const { data: allowed, error: permissionError } =
    await supabase.rpc("has_staff_permission", {
      p_permission: "dashboard.view",
    });

  if (permissionError || allowed !== true) {
    return {
      success: false,
      message: "Permission denied.",
    };
  }

  try {
    const action = form.get("action");

    let result;

    switch (action) {
      case "restrict": {
        const type = z.enum([
          "suspension",
          "ban",
        ]).parse(form.get("type"));

        result = await supabase.rpc(
          "admin_restrict_player",
          {
            p_user_id: uuid.parse(form.get("userId")),
            p_type: type,
            p_reason: reasonSchema.parse(form.get("reason")),
            p_hours:
              type === "suspension"
                ? z.coerce.number().int().min(1).max(8760)
                    .parse(form.get("hours"))
                : null,
          }
        );

        break;
      }

      case "revokeRestriction": {
        result = await supabase.rpc(
          "admin_revoke_restriction",
          {
            p_restriction_id: uuid.parse(
              form.get("restrictionId")
            ),
            p_reason: reasonSchema.parse(form.get("reason")),
          }
        );

        break;
      }

      case "role": {
        result = await supabase.rpc(
          "admin_set_player_role",
          {
            p_user_id: uuid.parse(form.get("userId")),
            p_role: roleSchema.parse(form.get("role")),
            p_reason: reasonSchema.parse(form.get("reason")),
          }
        );

        break;
      }

      case "verification": {
        result = await supabase.rpc(
          "admin_set_verification",
          {
            p_user_id: uuid.parse(form.get("userId")),
            p_verified: booleanValue(form, "verified"),
            p_reason: reasonSchema.parse(form.get("reason")),
          }
        );

        break;
      }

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
            p_user_id: uuid.parse(form.get("userId")),
            p_amount: amount,
            p_reason: reasonSchema.parse(form.get("reason")),
            p_request_id: uuid.parse(
              form.get("requestId")
            ),
          }
        );

        break;
      }

      case "playerTitle": {
        result = await supabase.rpc(
          "admin_manage_player_title",
          {
            p_user_id: uuid.parse(form.get("userId")),
            p_title_id: titleId.parse(form.get("titleId")),
            p_award: booleanValue(form, "award"),
            p_reason: reasonSchema.parse(form.get("reason")),
          }
        );

        break;
      }

      case "saveTitle": {
        result = await supabase.rpc(
          "admin_save_title",
          {
            p_id: titleId.parse(form.get("titleId")),
            p_name: z.string().trim().min(1).max(64)
              .parse(form.get("name")),
            p_description: z.string().max(300)
              .parse(form.get("description")),
            p_rarity: z.string().min(1).max(50)
              .parse(form.get("rarity")),
            p_color: z.string().regex(/^#[a-f0-9]{6}$/i)
              .parse(form.get("color")),
            p_icon: z.string().regex(/^[a-z0-9-]{1,50}$/)
              .parse(form.get("icon")),
            p_hidden: booleanValue(form, "hidden"),
          }
        );

        break;
      }

      case "track": {
        result = await supabase.rpc(
          "admin_set_track_enabled",
          {
            p_track_id: uuid.parse(form.get("trackId")),
            p_enabled: booleanValue(form, "enabled"),
            p_reason: reasonSchema.parse(form.get("reason")),
          }
        );

        break;
      }

      case "permission": {
        result = await supabase.rpc(
          "admin_set_staff_permission",
          {
            p_role: z.enum([
              "administrator",
              "developer",
              "moderator",
            ]).parse(form.get("role")),

            p_permission: z.string().max(100)
              .parse(form.get("permission")),

            p_enabled: booleanValue(form, "enabled"),
          }
        );

        break;
      }

      case "settings": {
        result = await supabase.rpc(
          "admin_update_platform_settings",
          {
            p_maintenance: booleanValue(form, "maintenance"),
            p_message: z.string().trim().min(1).max(500)
              .parse(form.get("message")),
            p_registration: booleanValue(form, "registration"),
            p_gameplay: booleanValue(form, "gameplay"),
          }
        );

        break;
      }

      default:
        return {
          success: false,
          message: "Unknown administrative action.",
        };
    }

    if (result.error || result.data === false) {
      console.error(
        "[STAFF] Action failed:",
        action,
        result.error
      );

      return {
        success: false,
        message:
          "Action rejected. Check your permissions, target and submitted values.",
      };
    }

    revalidatePath("/staff/manage", "layout");
    revalidatePath("/leaderboards");
    revalidatePath("/profile/[username]", "page");
    revalidatePath("/account/titles");

    return {
      success: true,
      message: "Administrative action completed.",
    };

  } catch (error) {
    console.error("[STAFF] Invalid action:", error);

    return {
      success: false,
      message: "Invalid details or unable to complete action.",
    };
  }
}
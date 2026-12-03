import "server-only";

import { cache } from "react";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

import { hasPermission } from "@/config/staff";

// ─────────────────────────────────────
// STAFF ROLES
// ─────────────────────────────────────

const ALLOWED_STAFF_ROLES = new Set([
  "owner",
  "administrator",
  "developer",
  "moderator",
]);

// ─────────────────────────────────────
// STAFF READ RPC PERMISSIONS
// ─────────────────────────────────────

const STAFF_READ_PERMISSIONS = {
  admin_search_players: "players.view",
  admin_get_player: "players.view",
  admin_get_titles: "titles.award",
  admin_get_title_rarities: "titles.manage",
  admin_search_tracks: "music.manage",
  admin_get_audit_logs: "audit.view",
  admin_get_security_events: "audit.view",
  admin_get_staff_permissions: "staff.manage",
  admin_get_platform_overview: "dashboard.view",
  admin_get_system_health: "health.view",
  get_platform_settings: "settings.manage",
} as const;

export type StaffReadRPC =
  keyof typeof STAFF_READ_PERMISSIONS;

// ─────────────────────────────────────
// RETRIEVE STAFF PERMISSIONS
// ─────────────────────────────────────

export const getStaffPermissions = cache(
  async (): Promise<string[]> => {
    await connection();

    try {
      const supabase = await createClient();

      const { data, error } = await supabase.rpc(
        "get_my_staff_permissions"
      );

      if (error) {
        console.error(
          "[STAFF] Permission lookup failed:",
          error.code
        );

        return [];
      }

      if (!Array.isArray(data)) {
        return [];
      }

      const permissions = data.filter(
        (item): item is string =>
          typeof item === "string" &&
          item.length > 0
      );

      return [...new Set(permissions)];

    } catch (error) {
      console.error(
        "[STAFF] Unable to retrieve permissions:",
        error instanceof Error
          ? error.name
          : "Unknown error"
      );

      return [];
    }
  }
);

// ─────────────────────────────────────
// REQUIRE STAFF ACCESS
// ─────────────────────────────────────

export const requireStaff = cache(async () => {
  await connection();

  const user = await getCurrentUser();

  // Require authentication.

  if (!user) {
    redirect("/auth/login");
  }

  // Require completed account setup.

  if (!user.setupCompleted) {
    redirect("/account/setup");
  }

  // Require an eligible staff role.

  if (!ALLOWED_STAFF_ROLES.has(user.role)) {
    notFound();
  }

  // Retrieve live database permissions.

  const permissions = await getStaffPermissions();

  // Require permission to access administration.

  if (!hasPermission(
    permissions,
    "dashboard.view"
  )) {
    notFound();
  }

  return {
    user,
    permissions,
  };
});

// ─────────────────────────────────────
// REQUIRE INDIVIDUAL PERMISSION
// ─────────────────────────────────────

export async function requirePermission(
  permission: string
) {
  const staff = await requireStaff();

  if (!hasPermission(
    staff.permissions,
    permission
  )) {
    notFound();
  }

  return staff;
}

// ─────────────────────────────────────
// REQUIRE MULTIPLE PERMISSIONS
// ─────────────────────────────────────

export async function requireAllPermissions(
  permissions: readonly string[]
) {
  const staff = await requireStaff();

  const allowed = permissions.every(
    (permission) =>
      hasPermission(
        staff.permissions,
        permission
      )
  );

  if (!allowed) {
    notFound();
  }

  return staff;
}

// ─────────────────────────────────────
// REQUIRE OWNER ACCESS
// ─────────────────────────────────────

export async function requireStaffOwner() {
  const staff = await requireStaff();

  if (staff.user.role !== "owner") {
    notFound();
  }

  return staff;
}

// ─────────────────────────────────────
// PROTECTED ADMINISTRATIVE READS
// ─────────────────────────────────────

export async function staffRead<T>(
  functionName: StaffReadRPC,
  args: Record<string, unknown> = {}
): Promise<T> {
  await connection();

  // Validate the RPC against the runtime whitelist.

  if (
    !Object.prototype.hasOwnProperty.call(
      STAFF_READ_PERMISSIONS,
      functionName
    )
  ) {
    console.error(
      "[STAFF] Unsupported administrative read."
    );

    throw new Error(
      "Invalid administrative operation."
    );
  }

  // Require the permission associated with this RPC.

  const permission =
    STAFF_READ_PERMISSIONS[functionName];

  await requirePermission(permission);

  // Execute using the authenticated user's session.
  // Never use the service-role client here.

  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    functionName,
    args
  );

  if (error) {
    console.error(
      `[STAFF] ${functionName} failed:`,
      error.code
    );

    throw new Error(
      "Unable to retrieve administration data."
    );
  }

  if (data === null || data === undefined) {
    console.error(
      `[STAFF] ${functionName} returned no data.`
    );

    throw new Error(
      "Administration data is unavailable."
    );
  }

  return data as T;
}
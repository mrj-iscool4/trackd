import "server-only";

import { cache } from "react";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { hasPermission } from "@/config/staff";

export const getStaffPermissions = cache(
  async (): Promise<string[]> => {
    await connection();

    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "get_my_staff_permissions"
    );

    if (error) {
      console.error("[STAFF] Permission error:", error);
      return [];
    }

    return Array.isArray(data)
      ? data.filter(
          (item): item is string =>
            typeof item === "string"
        )
      : [];
  }
);

export const requireStaff = cache(async () => {
  await connection();

  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const permissions = await getStaffPermissions();

  if (!hasPermission(permissions, "dashboard.view")) {
    notFound();
  }

  return {
    user,
    permissions,
  };
});

export async function requirePermission(
  permission: string
) {
  const staff = await requireStaff();

  if (!hasPermission(staff.permissions, permission)) {
    notFound();
  }

  return staff;
}

export type StaffReadRPC =
  | "admin_search_players"
  | "admin_get_player"
  | "admin_get_titles"
  | "admin_get_title_rarities"
  | "admin_search_tracks"
  | "admin_get_audit_logs"
  | "admin_get_staff_permissions"
  | "admin_get_platform_overview"
  | "admin_get_system_health"
  | "get_platform_settings";

export async function staffRead<T>(
  functionName: StaffReadRPC,
  args: Record<string, unknown> = {}
): Promise<T> {
  await connection();

  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    functionName,
    args
  );

  if (error) {
    console.error(
      `[STAFF] ${functionName}:`,
      error
    );

    throw new Error("Unable to retrieve administration data.");
  }

  return data as T;
}
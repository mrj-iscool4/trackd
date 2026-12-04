import { connection } from "next/server";
import type { ReactNode } from "react";

import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

import MaintenanceScreen from "./MaintenanceScreen";

export default async function MaintenanceGate({
  children,
}: {
  children: ReactNode;
}) {
  await connection();

  const [user, settings] = await Promise.all([
    getCurrentUser(),
    (async () => {
      const supabase = await createClient();
      return supabase.rpc("get_platform_settings");
    })(),
  ]);

  if (user?.role === "owner") return children;

  const { data, error } = settings;

  if (error || !data) {
    return (
      <MaintenanceScreen
        message="Trackd is temporarily unavailable."
      />
    );
  }

  if (data.maintenanceMode) {
    return (
      <MaintenanceScreen
        message={data.maintenanceMessage}
      />
    );
  }

  return children;
}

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

  const user = await getCurrentUser();

  if (user?.role === "owner") {
    return children;
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "get_platform_settings"
  );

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
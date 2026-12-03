import "server-only";

import { requireOwner } from "@/lib/admin/server";

import {
  createClient,
} from "@/lib/supabase/server";

import type {
  SchedulerOverview,
} from "@/types/scheduler";

export async function getSchedulerOverview():
  Promise<SchedulerOverview> {

  await requireOwner();

  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "admin_get_scheduler_overview"
  );

  if (error || !data) {
    console.error(
      "Scheduler overview error:",
      error
    );

    throw new Error(
      "Unable to retrieve scheduler overview."
    );
  }

  return data as SchedulerOverview;
}
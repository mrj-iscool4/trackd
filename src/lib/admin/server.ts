import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

import type {
  AdminOverview,
  ScheduledChallenge,
} from "@/types/admin";

export const requireOwner = cache(async () => {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  if (
    user.role !== "owner" ||
    !user.setupCompleted
  ) {
    redirect("/");
  }

  return user;
});

export async function getAdminOverview() {
  await requireOwner();

  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "get_admin_overview"
  );

  if (error) {
    console.error("Admin overview:", error);

    throw new Error(
      "Unable to retrieve administration statistics."
    );
  }

  return data as AdminOverview;
}

export async function getScheduledChallenges(
  date: string
) {
  await requireOwner();

  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "admin_get_challenges",
    {
      p_date: date,
    }
  );

  if (error) {
    console.error("Admin challenges:", error);

    throw new Error(
      "Unable to retrieve scheduled challenges."
    );
  }

  return data as ScheduledChallenge[];
}
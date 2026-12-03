import { Suspense } from "react";

import {
  requireOwner,
} from "@/lib/admin/server";

import {
  createClient,
} from "@/lib/supabase/server";

import SeasonManagement from
  "@/components/admin/SeasonManagement";

import type {
  CompetitiveSeason,
} from "@/types/season";

export const metadata = {
  title: "Season Management | Trackd",

  robots: {
    index: false,
    follow: false,
  },
};

async function SeasonAdminContent() {

  await requireOwner();

  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "admin_get_seasons"
  );

  if (error) {
    throw new Error(
      "Unable to retrieve competitive seasons."
    );
  }

  return (
    <SeasonManagement
      seasons={
        (data ?? []) as CompetitiveSeason[]
      }
    />
  );
}

export default function AdminSeasonsPage() {

  return (
    <Suspense
      fallback={
        <div className="h-96 animate-pulse rounded-xl bg-surface" />
      }
    >
      <SeasonAdminContent />
    </Suspense>
  );
}
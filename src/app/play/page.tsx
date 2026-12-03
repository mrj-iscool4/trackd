import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { getDailyOverview } from "@/lib/game/server";

import DailyDashboard from "@/components/game/DailyDashboard";
import AccessNotice from "@/components/staff/AccessNotice";

// ─────────────────────────────────────────
// METADATA
// ─────────────────────────────────────────

export const metadata = {
  title: "Daily challenges | Trackd",
  description: "Test your music knowledge across six daily challenges.",
};

// ─────────────────────────────────────────
// PAGE CONTENT
// ─────────────────────────────────────────

async function PlayContent() {
  await connection();

  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  if (!user.setupCompleted) {
    redirect("/account/setup");
  }

  const overview = await getDailyOverview();

  if (!overview) {
    throw new Error("Unable to load daily challenges.");
  }

  return (
    <>
      <Suspense fallback={null}>
        <div className="mx-auto w-full max-w-6xl px-6 empty:hidden">
          <AccessNotice />
        </div>
      </Suspense>

      <DailyDashboard overview={overview} />
    </>
  );
}

// ─────────────────────────────────────────
// LOADING SKELETON
// ─────────────────────────────────────────

function PlaySkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl animate-pulse space-y-8 px-6 py-8">

      <div className="space-y-3">
        <div className="h-9 w-64 rounded-md bg-surface" />
        <div className="h-4 w-48 rounded-md bg-surface" />
      </div>

      <div className="h-36 rounded-xl border border-border bg-surface" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="h-72 rounded-xl border border-border bg-surface"
          />
        ))}

      </div>

    </div>
  );
}

// ─────────────────────────────────────────
// PAGE EXPORT
// ─────────────────────────────────────────

export default function PlayPage() {
  return (
    <Suspense fallback={<PlaySkeleton />}>
      <PlayContent />
    </Suspense>
  );
}
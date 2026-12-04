import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { getDailyOverview } from "@/lib/game/server";
import { getGameplayAccess } from "@/lib/security/access";

import DailyDashboard from "@/components/game/DailyDashboard";
import AccessNotice from "@/components/staff/AccessNotice";
import MaintenanceGate from "@/components/security/MaintenanceGate";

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

  // Authentication

  if (!user) {
    redirect("/auth/login");
  }

  // Account setup

  if (!user.setupCompleted) {
    redirect("/account/setup");
  }

  // Gameplay access enforcement

const access = await getGameplayAccess();

if (
  access.reason === "legal_requirements_required"
) {
  redirect("/account/eligibility");
}

if (!access.allowed) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-4 px-6 py-8">

        <h1 className="text-2xl font-bold">
          Daily challenges
        </h1>

        <AccessNotice />

        <p className="text-sm text-muted">
          Daily challenges are currently unavailable.
        </p>

      </div>
    );
  }

  // Retrieve daily challenges

  const overview = await getDailyOverview();

  if (!overview) {
    throw new Error("Unable to load daily challenges.");
  }

  return <DailyDashboard overview={overview} />;
}

// ─────────────────────────────────────────
// LOADING SKELETON
// ─────────────────────────────────────────

function PlaySkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl motion-safe:animate-pulse space-y-6 px-4 py-6 sm:px-6">

      <div className="space-y-3">
        <div className="h-9 w-64 rounded-md bg-surface" />
        <div className="h-4 w-48 rounded-md bg-surface" />
      </div>

      <div className="h-28 rounded-lg border border-border bg-surface" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="h-48 rounded-lg border border-border bg-surface"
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
      <MaintenanceGate>
        <PlayContent />
      </MaintenanceGate>
    </Suspense>
  );
}
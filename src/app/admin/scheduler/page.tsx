import { Suspense } from "react";

import {
  getSchedulerOverview,
} from "@/lib/scheduler/server";

import SchedulerDashboard from
  "@/components/admin/SchedulerDashboard";

export const maxDuration = 300;

export const metadata = {
  title: "Automatic scheduler | Trackd",

  robots: {
    index: false,
    follow: false,
  },
};

async function SchedulerContent() {
  const overview =
    await getSchedulerOverview();

  return (
    <SchedulerDashboard
      overview={overview}
    />
  );
}

function SchedulerSkeleton() {
  return (
    <div className="animate-pulse space-y-6">

      <div className="h-10 w-64 rounded-lg bg-surface" />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        {Array.from(
          { length: 4 },
          (_, index) => (
            <div
              key={index}
              className="h-28 rounded-xl border border-border bg-surface"
            />
          )
        )}

      </div>

      <div className="h-28 rounded-xl bg-surface" />

      <div className="h-96 rounded-xl bg-surface" />

      <div className="h-72 rounded-xl bg-surface" />

    </div>
  );
}

export default function SchedulerPage() {
  return (
    <Suspense fallback={<SchedulerSkeleton />}>
      <SchedulerContent />
    </Suspense>
  );
}
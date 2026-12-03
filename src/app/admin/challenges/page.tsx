import { Suspense } from "react";
import { connection } from "next/server";

import {
  getScheduledChallenges,
} from "@/lib/admin/server";

import { getUTCDate } from "@/lib/game/rules";

import ChallengeScheduler from
  "@/components/admin/ChallengeScheduler";

export const metadata = {
  title: "Manage challenges | Trackd",
  robots: {
    index: false,
    follow: false,
  },
};

async function ChallengesContent() {
  await connection();

  const date = getUTCDate();

  const challenges =
    await getScheduledChallenges(date);

  return (
    <ChallengeScheduler
      initialDate={date}
      initialChallenges={challenges}
    />
  );
}

export default function AdminChallengesPage() {
  return (
    <Suspense
      fallback={
        <div className="animate-pulse space-y-5">
          <div className="h-9 w-48 rounded-lg bg-surface" />
          <div className="h-28 rounded-xl bg-surface" />
          <div className="h-96 rounded-xl bg-surface" />
        </div>
      }
    >
      <ChallengesContent />
    </Suspense>
  );
}
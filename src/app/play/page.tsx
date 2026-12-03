import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import MusicSearchDemo from "./MusicSearchDemo";

export const metadata = {
  title: "Play | Trackd",
  description: "Play music guessing challenges on Trackd.",
};

async function PlayContent() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  if (!user.setupCompleted) {
    redirect("/account/setup");
  }

  return <MusicSearchDemo />;
}

function PlaySkeleton() {
  return (
    <div className="mx-auto w-full max-w-xl animate-pulse space-y-6 px-5 py-12">
      <div className="mx-auto size-16 rounded-2xl bg-surface" />

      <div className="mx-auto h-8 w-48 rounded-lg bg-surface" />

      <div className="h-52 rounded-xl border border-border bg-surface" />
    </div>
  );
}

export default function PlayPage() {
  return (
    <Suspense fallback={<PlaySkeleton />}>
      <PlayContent />
    </Suspense>
  );
}
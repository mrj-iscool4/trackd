import { Suspense } from "react";

import { redirect } from "next/navigation";

import {
  getCurrentUser,
} from "@/lib/auth";

import {
  getLeaderboard,
  isLeaderboardCategory,
} from "@/lib/leaderboards/server";

import {
  isDifficultyId,
} from "@/config/difficulties";

import LeaderboardClient from
  "@/components/leaderboards/LeaderboardClient";

export const metadata = {
  title: "Leaderboards | Trackd",
  description:
    "Compete with music fans and discover the highest-ranked Trackd players.",
};

interface LeaderboardPageProps {
  searchParams: Promise<{
    category?: string | string[];
    difficulty?: string | string[];
    page?: string | string[];
  }>;
}

async function LeaderboardContent({
  searchParams,
}: LeaderboardPageProps) {

  const params = await searchParams;

  const categoryValue =
    typeof params.category === "string"
      ? params.category
      : "global";

  const category =
    isLeaderboardCategory(categoryValue)
      ? categoryValue
      : "global";

  const difficultyValue =
    typeof params.difficulty === "string"
      ? params.difficulty
      : "easy";

  const difficulty =
    category === "difficulty"
      ? isDifficultyId(difficultyValue)
        ? difficultyValue
        : "easy"
      : null;

  const rawPage =
    typeof params.page === "string"
      ? Number(params.page)
      : 1;

  const page =
    Number.isSafeInteger(rawPage) &&
    rawPage > 0
      ? Math.min(rawPage, 10000)
      : 1;

  const [data, user] = await Promise.all([
    getLeaderboard(
      category,
      difficulty,
      page
    ),
    getCurrentUser(),
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(data.totalPlayers / data.limit)
  );

  if (page > totalPages) {
    const query = new URLSearchParams({
      category,
      page: String(totalPages),
    });

    if (difficulty) {
      query.set("difficulty", difficulty);
    }

    redirect(`/leaderboards?${query.toString()}`);
  }

  return (
    <LeaderboardClient
      data={data}
      signedIn={Boolean(user)}
    />
  );
}

function LeaderboardSkeleton() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse space-y-6">

      <div className="h-10 w-52 rounded-lg bg-surface" />

      <div className="h-14 rounded-xl border border-border bg-surface" />

      <div className="h-72 rounded-xl border border-border bg-surface" />

      <div className="h-28 rounded-xl bg-surface" />

      <div className="overflow-hidden rounded-xl border border-border bg-surface">

        {Array.from(
          { length: 8 },
          (_, index) => (
            <div
              key={index}
              className="flex items-center gap-4 border-b border-border p-4"
            >

              <div className="h-4 w-8 rounded bg-border" />

              <div className="size-10 rounded-full bg-border" />

              <div className="flex-1 space-y-2">

                <div className="h-3 w-28 rounded bg-border" />

                <div className="h-2 w-20 rounded bg-border" />

              </div>

              <div className="h-4 w-12 rounded bg-border" />

            </div>
          )
        )}

      </div>

    </div>
  );
}

export default function LeaderboardPage(
  props: LeaderboardPageProps
) {
  return (
    <Suspense fallback={<LeaderboardSkeleton />}>
      <LeaderboardContent {...props} />
    </Suspense>
  );
}
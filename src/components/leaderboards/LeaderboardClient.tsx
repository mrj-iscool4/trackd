"use client";

import Link from "next/link";

import {
  Trophy,
  Globe,
  CalendarDays,
  CalendarRange,
  Calendar,
  Target,
  Flame,
  Crosshair,
  ChevronLeft,
  ChevronRight,
  UserRound,
  Info,
} from "lucide-react";

import {
  DIFFICULTY_LIST,
} from "@/config/difficulties";

import type {
  DifficultyId,
} from "@/config/difficulties";

import type {
  LeaderboardData,
  LeaderboardCategory,
} from "@/types/leaderboard";

import LeaderboardPodium, {
  formatScore,
} from "./LeaderboardPodium";

import LeaderboardTable from
  "./LeaderboardTable";

import LeaderboardCountdown from
  "./LeaderboardCountdown";

// CATEGORY CONFIGURATION

const CATEGORIES = [
  {
    id: "global",
    name: "Global",
    icon: Globe,
    description: "Lifetime XP rankings.",
  },
  {
    id: "daily",
    name: "Daily",
    icon: CalendarDays,
    description: "Gameplay XP earned today.",
  },
  {
    id: "weekly",
    name: "Weekly",
    icon: CalendarRange,
    description: "Gameplay XP earned this week.",
  },
  {
    id: "monthly",
    name: "Monthly",
    icon: Calendar,
    description: "Gameplay XP earned this month.",
  },
  {
    id: "difficulty",
    name: "Difficulty",
    icon: Target,
    description: "Successful difficulty completions.",
  },
  {
    id: "streaks",
    name: "Streaks",
    icon: Flame,
    description: "Longest consecutive daily winning streak.",
  },
  {
    id: "accuracy",
    name: "Accuracy",
    icon: Crosshair,
    description: "Win percentage across completed challenges.",
  },
] as const;

interface LeaderboardClientProps {
  data: LeaderboardData;
  signedIn: boolean;
}

function getLeaderboardUrl(
  category: LeaderboardCategory,
  difficulty: DifficultyId | null = null,
  page = 1
) {
  const params = new URLSearchParams();

  params.set("category", category);

  if (category === "difficulty") {
    params.set(
      "difficulty",
      difficulty ?? "easy"
    );
  }

  if (page > 1) {
    params.set("page", String(page));
  }

  return `/leaderboards?${params.toString()}`;
}

export default function LeaderboardClient({
  data,
  signedIn,
}: LeaderboardClientProps) {

  const category = CATEGORIES.find(
    (item) => item.id === data.category
  ) ?? CATEGORIES[0];

  const currentPage =
    Math.floor(data.offset / data.limit) + 1;

  const totalPages = Math.max(
    1,
    Math.ceil(data.totalPlayers / data.limit)
  );

  const currentPlayer = data.currentPlayer;

  return (
    <div className="mx-auto max-w-6xl space-y-6">

      {/* HEADER */}

      <header className="flex items-center justify-between gap-4">

        <div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Leaderboards
          </h1>

          <p className="mt-2 text-sm text-muted">
            Compete with music fans around the world.
          </p>

        </div>

        <div className="hidden size-12 items-center justify-center rounded-xl border border-primary/20 bg-primary-muted text-primary sm:flex">
          <Trophy size={25} />
        </div>

      </header>

      {/* CATEGORY NAVIGATION */}

      <nav
        aria-label="Leaderboard categories"
        className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-surface p-2"
      >

        {CATEGORIES.map((item) => {
          const Icon = item.icon;

          const active =
            data.category === item.id;

          return (
            <Link
              key={item.id}
              href={getLeaderboardUrl(
                item.id,
                data.difficulty
              )}
              aria-current={
                active ? "page" : undefined
              }
              scroll={false}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-medium transition sm:text-sm ${
                active
                  ? "bg-primary-muted text-primary"
                  : "text-muted hover:bg-surface-hover hover:text-foreground"
              }`}
            >

              <Icon size={16} />

              {item.name}

            </Link>
          );
        })}

      </nav>

      {/* CATEGORY INFORMATION */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div>

          <h2 className="text-base font-semibold">
            {category.name} rankings
          </h2>

          <p className="mt-1 text-xs text-muted">
            {category.description}
          </p>

        </div>

        {data.resetAt && (
          <LeaderboardCountdown
            resetAt={data.resetAt}
          />
        )}

      </div>

      {/* DIFFICULTY FILTER */}

      {data.category === "difficulty" && (
        <div className="flex flex-wrap gap-2">

          {DIFFICULTY_LIST.map((difficulty) => {
            const Icon = difficulty.icon;

            const active =
              data.difficulty === difficulty.id;

            return (
              <Link
                key={difficulty.id}
                href={getLeaderboardUrl(
                  "difficulty",
                  difficulty.id
                )}
                scroll={false}
                aria-current={
                  active ? "page" : undefined
                }
                style={
                  active
                    ? {
                        color: difficulty.color,
                        borderColor: difficulty.color,
                        backgroundColor:
                          `${difficulty.color}12`,
                      }
                    : undefined
                }
                className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium text-muted transition hover:bg-surface-hover"
              >

                <Icon size={15} />

                {difficulty.name}

              </Link>
            );
          })}

        </div>
      )}

      {/* ACCURACY REQUIREMENTS */}

      {data.category === "accuracy" && (
        <div className="flex items-center gap-3 rounded-lg border border-border bg-surface p-4 text-xs text-muted">

          <Info
            size={18}
            className="shrink-0 text-primary"
          />

          Players must complete at least 50
          challenges to qualify for accuracy rankings.

        </div>
      )}

      {/* PODIUM */}

      {currentPage === 1 && (
        <LeaderboardPodium
          players={data.players.slice(0, 3)}
          category={data.category}
        />
      )}

      {/* PERSONAL POSITION */}

      {signedIn && (
        <section className="rounded-xl border border-primary/20 bg-primary-muted p-4 sm:p-5">

          <p className="text-xs font-medium text-primary">
            Your position
          </p>

          {currentPlayer ? (
            <div className="mt-4 flex items-center gap-4">

              <span className="text-xl font-bold tabular-nums sm:text-2xl">
                #{currentPlayer.rank.toLocaleString(
                  "en-GB"
                )}
              </span>

              <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-background">

                {currentPlayer.avatar ? (
                  <img
                    src={currentPlayer.avatar}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : (
                  <UserRound
                    size={20}
                    className="text-muted"
                  />
                )}

              </div>

              <div className="min-w-0 flex-1">

                <p className="truncate text-sm font-semibold">
                  {currentPlayer.displayName}
                </p>

                <p className="mt-1 truncate text-xs text-muted">
                  @{currentPlayer.username}
                </p>

              </div>

              <span className="text-right text-sm font-semibold tabular-nums text-primary">
                {formatScore(
                  currentPlayer.score,
                  data.category
                )}
              </span>

            </div>
          ) : (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">

              <div>

                <p className="text-sm font-semibold">
                  Not ranked
                </p>

                <p className="mt-1 text-xs text-muted">
                  Complete eligible challenges to join the rankings.
                </p>

              </div>

              <Link
                href="/play"
                className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-background hover:bg-primary-hover"
              >
                Play now
              </Link>

            </div>
          )}

        </section>
      )}

      {/* LEADERBOARD TABLE */}

      <div className="flex items-center justify-between">

        <h2 className="text-sm font-semibold">
          Player rankings
        </h2>

        <span className="text-xs text-muted">
          {data.totalPlayers.toLocaleString("en-GB")} ranked players
        </span>

      </div>

      <LeaderboardTable
        players={data.players}
        category={data.category}
        currentUserId={currentPlayer?.userId}
      />

      {/* PAGINATION */}

      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-4">

          <span className="text-xs text-muted">
            Page {currentPage} of {totalPages}
          </span>

          <div className="flex items-center gap-2">

            {currentPage > 1 ? (
              <Link
                href={getLeaderboardUrl(
                  data.category,
                  data.difficulty,
                  currentPage - 1
                )}
                scroll={false}
                className="flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-2 text-xs hover:bg-surface-hover"
              >
                <ChevronLeft size={15} />
                Previous
              </Link>
            ) : (
              <span className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs text-subtle opacity-50">
                <ChevronLeft size={15} />
                Previous
              </span>
            )}

            {currentPage < totalPages ? (
              <Link
                href={getLeaderboardUrl(
                  data.category,
                  data.difficulty,
                  currentPage + 1
                )}
                scroll={false}
                className="flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-2 text-xs hover:bg-surface-hover"
              >
                Next
                <ChevronRight size={15} />
              </Link>
            ) : (
              <span className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs text-subtle opacity-50">
                Next
                <ChevronRight size={15} />
              </span>
            )}

          </div>

        </div>
      )}

      <p className="pb-4 text-center text-[11px] text-subtle">
        Rankings are calculated server-side.
        All competitive periods use UTC.
      </p>

    </div>
  );
}
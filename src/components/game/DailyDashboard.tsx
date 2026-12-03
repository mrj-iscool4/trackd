import {
  CalendarDays,
  Gamepad2,
  Zap,
} from "lucide-react";

import DailyCountdown from "./DailyCountdown";
import DifficultyCard from "./DifficultyCard";
import DailyBonuses from "./DailyBonuses";

import { DIFFICULTY_LIST } from "@/config/difficulties";
import type { DailyOverview } from "@/types/game";

interface DailyDashboardProps {
  overview: DailyOverview;
}

export default function DailyDashboard({
  overview,
}: DailyDashboardProps) {
  const completion =
    Math.min(100, overview.completed / 6 * 100);

  const formattedDate =
    new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(
      new Date(`${overview.date}T00:00:00Z`)
    );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-5 pb-12 pt-6 sm:px-8">

      {/* Page heading */}

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Daily challenges
          </h1>

          <p className="mt-2 text-sm text-muted">
            Six difficulties. Six songs. Every day.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-muted">
          <CalendarDays size={16} />
          {formattedDate}
        </div>
      </header>

      {/* Daily progress */}

      <section className="rounded-xl border border-border bg-surface p-6">

        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">

          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-muted">
              <Gamepad2 size={15} />
              Daily progress
            </div>

            <p className="mt-2 text-2xl font-semibold tabular-nums">
              {overview.completed}

              <span className="text-muted">
                {" / 6"}
              </span>
            </p>

            <p className="mt-1 text-[11px] text-subtle">
              {overview.won} won · {overview.lost} lost
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-muted">
              <Zap
                size={15}
                className="text-primary"
              />
              XP earned today
            </div>

            <p className="mt-2 text-2xl font-semibold tabular-nums text-primary">
              {overview.totalXP.toLocaleString("en-GB")}
            </p>

            <p className="mt-1 text-[11px] text-subtle">
              Including bonuses
            </p>
          </div>

          <DailyCountdown
            key={overview.resetsAt}
            resetsAt={overview.resetsAt}
          />

        </div>

        <div
          role="progressbar"
          aria-label="Daily challenge progress"
          aria-valuemin={0}
          aria-valuemax={6}
          aria-valuenow={overview.completed}
          className="mt-6 h-2 overflow-hidden rounded-full bg-border"
        >
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{
              width: `${completion}%`,
            }}
          />
        </div>

      </section>

      {/* Difficulty selection */}

      <section>
        <h2 className="mb-4 text-lg font-semibold tracking-tight">
          Choose a difficulty
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

          {DIFFICULTY_LIST.map((difficulty) => {
            const challenge = overview.challenges.find(
              (item) =>
                item.difficulty === difficulty.id
            );

            return (
              <DifficultyCard
                key={difficulty.id}
                challenge={
                  challenge ?? {
                    difficulty: difficulty.id,
                    available: false,
                    challengeId: null,
                    sessionId: null,
                    status: "unavailable",
                    attemptsUsed: 0,
                    maxAttempts: 6,
                    xpReward: difficulty.xpReward,
                    xpEarned: 0,
                  }
                }
              />
            );
          })}

        </div>
      </section>

      <DailyBonuses overview={overview} />

    </div>
  );
}
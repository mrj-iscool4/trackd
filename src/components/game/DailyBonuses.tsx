import {
  Gift,
  Trophy,
  CircleCheck,
  Lock,
} from "lucide-react";

import type { DailyOverview } from "@/types/game";

interface DailyBonusesProps {
  overview: DailyOverview;
}

export default function DailyBonuses({
  overview,
}: DailyBonusesProps) {
  const perfectWins = overview.challenges.filter(
    (challenge) =>
      challenge.status === "won" &&
      challenge.attemptsUsed === 1
  ).length;

  const bonuses = [
    {
      name: "Daily completion bonus",
      description: "Successfully complete all six challenges.",
      icon: Gift,
      xp: 500,
      progress: overview.won,
      earned: overview.completionBonusEarned,
      possible: overview.lost === 0,
    },

    {
      name: "Perfect daily bonus",
      description: "Complete all six challenges on your first attempt.",
      icon: Trophy,
      xp: 1000,
      progress: perfectWins,
      earned: overview.perfectBonusEarned,

      possible: overview.challenges.every(
        (challenge) =>
          challenge.status !== "lost" &&
          challenge.status !== "expired" &&
          (
            challenge.status === "won"
              ? challenge.attemptsUsed === 1
              : challenge.attemptsUsed === 0
          )
      ),
    },
  ];

  return (
    <section>

      <h2 className="mb-4 text-lg font-semibold tracking-tight">
        Daily bonuses
      </h2>

      <div className="grid gap-4 md:grid-cols-2">

        {bonuses.map((bonus) => {
          const Icon = bonus.icon;

          return (
            <article
              key={bonus.name}
              className="rounded-xl border border-border bg-surface p-5"
            >

              <div className="flex items-center gap-3">

                <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400">
                  <Icon size={22} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold">
                    {bonus.name}
                  </h3>

                  <p className="mt-1 text-xs font-medium text-primary">
                    +{bonus.xp.toLocaleString("en-GB")} XP
                  </p>
                </div>

                {bonus.earned ? (
                  <CircleCheck
                    size={20}
                    className="text-primary"
                  />
                ) : (
                  <Lock
                    size={17}
                    className="text-subtle"
                  />
                )}

              </div>

              <p className="mt-4 text-sm text-muted">
                {bonus.description}
              </p>

              <div className="mt-5">

                <div className="mb-2 flex justify-between text-xs">
                  <span className="text-muted">
                    {bonus.earned
                      ? "Reward earned"
                      : bonus.possible
                        ? "Progress"
                        : "No longer achievable today"}
                  </span>

                  <span className="font-medium tabular-nums">
                    {bonus.progress}/6
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-label={bonus.name}
                  aria-valuemin={0}
                  aria-valuemax={6}
                  aria-valuenow={Math.min(6, bonus.progress)}
                  className="h-1.5 overflow-hidden rounded-full bg-border"
                >
                  <div
                    className={`h-full rounded-full ${
                      bonus.possible || bonus.earned
                        ? "bg-primary"
                        : "bg-muted"
                    }`}
                    style={{
                      width: `${
                        Math.min(
                          100,
                          bonus.progress / 6 * 100
                        )
                      }%`,
                    }}
                  />
                </div>

              </div>

            </article>
          );
        })}

      </div>

    </section>
  );
}
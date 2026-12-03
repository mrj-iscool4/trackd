import {
  Signal,
  Crown,
  Lock,
  CircleCheck,
} from "lucide-react";

import type { PlayerProfile } from "@/lib/profile";

interface DifficultyStatisticsProps {
  profile: PlayerProfile;
}

const DIFFICULTIES = [
  {
    id: "easy",
    name: "Easy",
    color: "#24E263",
    title: "Rookie",
    titleId: "rookie",
  },
  {
    id: "medium",
    name: "Medium",
    color: "#EAB308",
    title: "Contender",
    titleId: "contender",
  },
  {
    id: "hard",
    name: "Hard",
    color: "#F97316",
    title: "Specialist",
    titleId: "specialist",
  },
  {
    id: "expert",
    name: "Expert",
    color: "#EF4444",
    title: "Expert",
    titleId: "expert",
  },
  {
    id: "impossible",
    name: "Impossible",
    color: "#A855F7",
    title: "Virtuoso",
    titleId: "virtuoso",
  },
  {
    id: "grandmaster",
    name: "Grandmaster",
    color: "#38BDF8",
    title: "Grandmaster",
    titleId: "grandmaster",
  },
] as const;

export default function DifficultyStatistics({
  profile,
}: DifficultyStatisticsProps) {
  return (
    <section>
      <div className="mb-4">
        <h2 className="text-lg font-semibold tracking-tight">
          Difficulty statistics
        </h2>

        <p className="mt-1 text-sm text-muted">
          Performance across all six daily challenges.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        {DIFFICULTIES.map((difficulty) => {
          const stats = profile.difficulties.find(
            (item) => item.difficulty_id === difficulty.id
          );

          const played = stats?.games_played ?? 0;
          const won = stats?.games_won ?? 0;

          const winRate = played > 0
            ? Math.round((won / played) * 100)
            : 0;

          const titleUnlocked = profile.unlockedTitles.some(
            (title) => title.id === difficulty.titleId
          );

          const titleProgress = Math.min(won, 10);
          const Icon =
            difficulty.id === "grandmaster"
              ? Crown
              : Signal;

          return (
            <div
              key={difficulty.id}
              className="border-b border-border p-5 last:border-b-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div
                    className="flex size-11 items-center justify-center rounded-lg"
                    style={{
                      color: difficulty.color,
                      backgroundColor: `${difficulty.color}12`,
                    }}
                  >
                    <Icon size={22} strokeWidth={2} />
                  </div>

                  <div>
                    <p
                      className="text-sm font-semibold"
                      style={{ color: difficulty.color }}
                    >
                      {difficulty.name}
                    </p>

                    <p className="mt-1 text-xs text-muted">
                      {played} played
                    </p>
                  </div>
                </div>

                <div className="flex gap-7">
                  <div className="text-right">
                    <p className="text-sm font-semibold tabular-nums">
                      {won}
                    </p>

                    <p className="text-xs text-muted">
                      Wins
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-semibold tabular-nums">
                      {winRate}%
                    </p>

                    <p className="text-xs text-muted">
                      Win rate
                    </p>
                  </div>
                </div>
              </div>

              {/* Title progression */}
              <div className="mt-4 rounded-lg bg-background p-3">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {titleUnlocked ? (
                      <CircleCheck
                        size={14}
                        className="text-primary"
                      />
                    ) : (
                      <Lock
                        size={14}
                        className="text-muted"
                      />
                    )}

                    <span className="text-xs text-muted">
                      {difficulty.title}
                    </span>
                  </div>

                  <span className="text-xs font-medium tabular-nums text-muted">
                    {titleUnlocked
                      ? "Unlocked"
                      : `${titleProgress}/10`}
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-label={`${difficulty.title} title progress`}
                  aria-valuemin={0}
                  aria-valuemax={10}
                  aria-valuenow={
                    titleUnlocked ? 10 : titleProgress
                  }
                  className="h-1.5 overflow-hidden rounded-full bg-border"
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${
                        titleUnlocked
                          ? 100
                          : titleProgress * 10
                      }%`,
                      backgroundColor: difficulty.color,
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
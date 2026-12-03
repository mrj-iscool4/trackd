import Link from "next/link";

import {
  BadgeCheck,
  UserRound,
  Trophy,
} from "lucide-react";

import type {
  LeaderboardCategory,
  LeaderboardPlayer,
} from "@/types/leaderboard";

import {
  formatScore,
} from "./LeaderboardPodium";

interface LeaderboardTableProps {
  players: LeaderboardPlayer[];
  category: LeaderboardCategory;
  currentUserId?: string;
}

function getRankColor(rank: number) {
  switch (rank) {
    case 1:
      return "text-yellow-400";

    case 2:
      return "text-slate-300";

    case 3:
      return "text-orange-400";

    default:
      return "text-muted";
  }
}

function getScoreLabel(
  category: LeaderboardCategory
) {
  switch (category) {
    case "accuracy":
      return "Win rate";

    case "difficulty":
      return "Wins";

    case "streaks":
      return "Longest streak";

    default:
      return "XP";
  }
}

export default function LeaderboardTable({
  players,
  category,
  currentUserId,
}: LeaderboardTableProps) {

  if (players.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-dashed border-border px-6 py-16 text-center">

        <Trophy
          size={34}
          className="text-subtle"
        />

        <h3 className="mt-4 text-sm font-semibold">
          No ranked players yet
        </h3>

        <p className="mt-2 max-w-xs text-sm text-muted">
          {category === "accuracy"
            ? "Players must complete at least 50 challenges to qualify."
            : "Complete challenges to earn a place on the leaderboard."}
        </p>

      </div>
    );
  }

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface">

      <div className="grid grid-cols-[40px_1fr_auto] items-center gap-3 border-b border-border px-4 py-3 text-xs font-medium text-muted sm:grid-cols-[55px_1fr_100px_120px]">

        <span>Rank</span>

        <span>Player</span>

        <span className="hidden text-right sm:block">
          Wins
        </span>

        <span className="text-right">
          {getScoreLabel(category)}
        </span>

      </div>

      <div className="divide-y divide-border">

        {players.map((player) => {
          const isCurrentUser =
            currentUserId === player.userId;

          return (
            <div
              key={player.userId}
              className={`grid grid-cols-[40px_1fr_auto] items-center gap-3 px-4 py-4 transition sm:grid-cols-[55px_1fr_100px_120px] ${
                isCurrentUser
                  ? "bg-primary-muted"
                  : "hover:bg-surface-hover"
              }`}
            >

              <div className={`text-sm font-semibold tabular-nums ${getRankColor(
                player.rank
              )}`}>
                #{player.rank.toLocaleString("en-GB")}
              </div>

              <Link
                href={`/profile/${player.username}`}
                className="group flex min-w-0 items-center gap-3"
              >

                <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background">

                  {player.avatar ? (
                    <img
                      src={player.avatar}
                      alt=""
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  ) : (
                    <UserRound
                      size={18}
                      className="text-muted"
                    />
                  )}

                </div>

                <div className="min-w-0">

                  <div className="flex items-center gap-1.5">

                    <span className="truncate text-sm font-medium group-hover:text-primary">
                      {player.displayName}
                    </span>

                    {player.verified && (
                      <BadgeCheck
                        size={15}
                        className="shrink-0 text-primary"
                      />
                    )}

                    {isCurrentUser && (
                      <span className="text-[10px] text-primary">
                        You
                      </span>
                    )}

                  </div>

                  <p className="mt-0.5 truncate text-xs text-muted">
                    @{player.username}
                  </p>

                  {player.title && (
                    <p
                      style={{
                        color: player.title.color,
                      }}
                      className="mt-1 truncate text-[10px] font-medium"
                    >
                      {player.title.name}
                    </p>
                  )}

                </div>

              </Link>

              <div className="hidden text-right text-xs tabular-nums text-muted sm:block">
                {(
                  category === "difficulty"
                    ? player.difficultyWins
                    : player.gamesWon
                ).toLocaleString("en-GB")}
              </div>

              <div className="text-right text-xs font-semibold tabular-nums text-primary sm:text-sm">
                {formatScore(
                  player.score,
                  category
                )}
              </div>

            </div>
          );
        })}

      </div>

    </section>
  );
}
import Link from "next/link";

import {
  Crown,
  Medal,
  BadgeCheck,
  UserRound,
} from "lucide-react";

import type {
  LeaderboardCategory,
  LeaderboardPlayer,
} from "@/types/leaderboard";

export function formatScore(
  score: number,
  category: LeaderboardCategory
) {
  const formatted = score.toLocaleString("en-GB");

  switch (category) {
    case "accuracy":
      return `${formatted}%`;

    case "difficulty":
      return `${formatted} wins`;

    case "streaks":
      return `${formatted} days`;

    default:
      return `${formatted} XP`;
  }
}

const PODIUM_COLORS = {
  1: "#eab308",
  2: "#c0c7ce",
  3: "#c58b59",
};

interface PodiumProps {
  players: LeaderboardPlayer[];
  category: LeaderboardCategory;
}

export default function LeaderboardPodium({
  players,
  category,
}: PodiumProps) {

  const positions = [
    { index: 1, height: 64 },
    { index: 0, height: 96 },
    { index: 2, height: 48 },
  ];

  if (players.length === 0) return null;

  return (
    <section className="rounded-xl border border-border bg-surface px-3 pt-6 sm:px-8">

      <div className="mx-auto grid max-w-2xl grid-cols-3 items-end gap-2 sm:gap-6">

        {positions.map(({ index, height }) => {
          const player = players[index];

          if (!player) {
            return <div key={index} />;
          }

          const rank = player.rank;

          const color =
            PODIUM_COLORS[
              rank as keyof typeof PODIUM_COLORS
            ] ?? "#929d91";

          const first = rank === 1;

          const Icon = first ? Crown : Medal;

          return (
            <div
              key={player.userId}
              className="flex min-w-0 flex-col items-center"
            >

              <Icon
                size={first ? 30 : 23}
                style={{ color }}
                className="mb-3"
              />

              <Link
                href={`/profile/${player.username}`}
                className="group flex w-full flex-col items-center"
              >

                <div
                  style={{ borderColor: color }}
                  className={`flex items-center justify-center overflow-hidden rounded-full border-2 bg-background ${
                    first
                      ? "size-20 sm:size-24"
                      : "size-14 sm:size-20"
                  }`}
                >

                  {player.avatar ? (
                    <img
                      src={player.avatar}
                      alt=""
                      className="size-full object-cover"
                    />
                  ) : (
                    <UserRound
                      size={first ? 32 : 24}
                      className="text-muted"
                    />
                  )}

                </div>

                <div className="mt-3 flex max-w-full items-center gap-1">

                  <span className="truncate text-xs font-semibold group-hover:text-primary sm:text-sm">
                    {player.displayName}
                  </span>

                  {player.verified && (
                    <BadgeCheck
                      size={14}
                      className="shrink-0 text-primary"
                    />
                  )}

                </div>

                <span className="mt-1 max-w-full truncate text-[10px] text-muted">
                  @{player.username}
                </span>

              </Link>

              <div className="mt-3 text-center">

                <p className="text-xs font-semibold tabular-nums text-primary sm:text-sm">
                  {formatScore(
                    player.score,
                    category
                  )}
                </p>

              </div>

              <div
                style={{
                  height,
                  color,
                  borderTopColor: color,
                }}
                className="mt-4 flex w-full items-center justify-center rounded-t-lg border-t-2 bg-background"
              >

                <span className="text-2xl font-bold">
                  {rank}
                </span>

              </div>

            </div>
          );
        })}

      </div>

    </section>
  );
}
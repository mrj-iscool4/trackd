import Link from "next/link";

import {
  Trophy,
  UserRound,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import type {
  SeasonLeaderboardData,
} from "@/types/season";

const REWARD_COLORS = {
  champion: "#EAB308",
  elite: "#A855F7",
  contender: "#38BDF8",
};

export default function SeasonLeaderboard({
  data,
}: {
  data: SeasonLeaderboardData;
}) {

  const page =
    Math.floor(data.offset / data.limit) + 1;

  const pages = Math.max(
    1,
    Math.ceil(data.totalPlayers / data.limit)
  );

  const base = `/seasons/${data.season.id}`;

  return (
    <div className="space-y-5">

      {data.currentPlayer && (

        <section className="rounded-xl border border-primary/20 bg-primary-muted p-5">

          <p className="text-xs font-medium text-primary">
            Your season position
          </p>

          <div className="mt-4 flex items-center gap-4">

            <span className="text-2xl font-bold">
              #{data.currentPlayer.rank}
            </span>

            <div className="flex-1">
              <p className="font-medium">
                {data.currentPlayer.displayName}
              </p>

              <p className="text-xs text-muted">
                @{data.currentPlayer.username}
              </p>
            </div>

            <span className="font-semibold text-primary">
              {data.currentPlayer.score.toLocaleString("en-GB")} XP
            </span>

          </div>

        </section>

      )}

      <div className="flex items-center justify-between">

        <h2 className="font-semibold">
          {data.season.status === "completed"
            ? "Final rankings"
            : "Season rankings"}
        </h2>

        <span className="text-xs text-muted">
          {data.totalPlayers.toLocaleString("en-GB")} players
        </span>

      </div>

      {data.players.length === 0 ? (

        <div className="rounded-xl border border-dashed border-border p-12 text-center">

          <Trophy
            size={32}
            className="mx-auto text-subtle"
          />

          <h3 className="mt-4 font-medium">
            No ranked players yet
          </h3>

          <p className="mt-2 text-sm text-muted">
            {data.season.status === "upcoming"
              ? "This season has not started yet."
              : "Seasonal rankings will appear here."}
          </p>

        </div>

      ) : (

        <section className="overflow-hidden rounded-xl border border-border bg-surface">

          <div className="grid grid-cols-[45px_1fr_auto] gap-3 border-b border-border p-4 text-xs text-muted">

            <span>Rank</span>
            <span>Player</span>
            <span>Season XP</span>

          </div>

          <div className="divide-y divide-border">

            {data.players.map((player) => (

              <div
                key={player.userId}
                className={`grid grid-cols-[45px_1fr_auto] items-center gap-3 p-4 ${
                  data.currentPlayer?.userId === player.userId
                    ? "bg-primary-muted"
                    : ""
                }`}
              >

                <span
                  className={`text-sm font-semibold ${
                    player.rank === 1
                      ? "text-yellow-400"
                      : player.rank === 2
                        ? "text-slate-300"
                        : player.rank === 3
                          ? "text-orange-400"
                          : "text-muted"
                  }`}
                >
                  #{player.rank}
                </span>

                <Link
                  href={`/profile/${player.username}`}
                  className="group flex min-w-0 items-center gap-3"
                >

                  <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-background">

                    {player.avatar ? (
                      <img
                        src={player.avatar}
                        alt=""
                        className="size-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <UserRound
                        size={20}
                        className="text-muted"
                      />
                    )}

                  </div>

                  <div className="min-w-0">

                    <div className="flex items-center gap-1">

                      <span className="truncate text-sm font-medium group-hover:text-primary">
                        {player.displayName}
                      </span>

                      {player.verified && (
                        <BadgeCheck
                          size={15}
                          className="shrink-0 text-primary"
                        />
                      )}

                    </div>

                    <p className="truncate text-xs text-muted">
                      @{player.username}
                    </p>

                    {player.reward ? (

                      <p
                        style={{
                          color:
                            REWARD_COLORS[player.reward.type],
                        }}
                        className="mt-1 text-[10px] font-medium"
                      >
                        {player.reward.title}
                      </p>

                    ) : player.title ? (

                      <p
                        style={{ color: player.title.color }}
                        className="mt-1 text-[10px]"
                      >
                        {player.title.name}
                      </p>

                    ) : null}

                  </div>

                </Link>

                <span className="text-sm font-semibold tabular-nums text-primary">
                  {player.score.toLocaleString("en-GB")}
                </span>

              </div>

            ))}

          </div>

        </section>

      )}

      {pages > 1 && (

        <div className="flex items-center justify-between">

          <span className="text-xs text-muted">
            Page {page} of {pages}
          </span>

          <div className="flex gap-2">

            {page > 1 && (
              <Link
                href={`${base}?page=${page - 1}`}
                className="flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-2 text-xs"
              >
                <ChevronLeft size={14} />
                Previous
              </Link>
            )}

            {page < pages && (
              <Link
                href={`${base}?page=${page + 1}`}
                className="flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-2 text-xs"
              >
                Next
                <ChevronRight size={14} />
              </Link>
            )}

          </div>

        </div>

      )}

    </div>
  );
}
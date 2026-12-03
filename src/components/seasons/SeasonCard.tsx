import Link from "next/link";

import {
  Trophy,
  ArrowRight,
  CalendarDays,
} from "lucide-react";

import type {
  CompetitiveSeason,
} from "@/types/season";

import LeaderboardCountdown from
  "@/components/leaderboards/LeaderboardCountdown";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

export default function SeasonCard({
  season,
}: {
  season: CompetitiveSeason;
}) {
  const active = season.status === "active";

  return (
    <article className="relative overflow-hidden rounded-2xl border border-border bg-surface p-6 sm:p-8">

      <div className="pointer-events-none absolute right-0 top-0 size-64 rounded-full bg-primary/5 blur-3xl" />

      <div className="relative space-y-6">

        <div className="flex items-center gap-4">

          <div className="flex size-14 items-center justify-center rounded-xl border border-primary/20 bg-primary-muted text-primary">
            <Trophy size={30} />
          </div>

          <div className="flex-1">

            <p className="text-xs font-medium uppercase tracking-widest text-muted">
              Trackd competitive
            </p>

            <h2 className="mt-1 text-2xl font-bold">
              Season {String(season.number).padStart(2, "0")}
            </h2>

          </div>

          <span
            className={`rounded-md px-3 py-1 text-xs font-medium capitalize ${
              active
                ? "bg-primary-muted text-primary"
                : "bg-background text-muted"
            }`}
          >
            {season.status}
          </span>

        </div>

        <div>

          <h3 className="text-xl font-semibold">
            {season.name}
          </h3>

          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            {season.description ??
              "Compete against the community and earn exclusive seasonal rewards."}
          </p>

        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-muted">

          <CalendarDays size={16} />

          {formatDate(season.startsAt)}

          <span>—</span>

          {formatDate(season.endsAt)}

        </div>

        {active && (
          <LeaderboardCountdown resetAt={season.endsAt} />
        )}

        <Link
          href={`/seasons/${season.id}`}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-background hover:bg-primary-hover"
        >
          {season.status === "completed"
            ? "View final results"
            : "View leaderboard"}

          <ArrowRight size={17} />

        </Link>

      </div>

    </article>
  );
}
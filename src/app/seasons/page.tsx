import { Suspense } from "react";
import Link from "next/link";

import {
  Trophy,
  History,
  ArrowRight,
} from "lucide-react";

import { getSeasons } from "@/lib/seasons/server";

import SeasonCard from
  "@/components/seasons/SeasonCard";

import SeasonRewards from
  "@/components/seasons/SeasonRewards";

export const metadata = {
  title: "Competitive Seasons | Trackd",
  description:
    "Compete in monthly seasons and earn exclusive Trackd rewards.",
};

async function SeasonsContent() {

  const seasons = await getSeasons();

  const featured =
    seasons.currentSeason ??
    seasons.upcomingSeason;

  return (
    <div className="mx-auto max-w-6xl space-y-8">

      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Competitive seasons
          </h1>

          <p className="mt-2 text-sm text-muted">
            A fresh competition every month.
            Make every guess count.
          </p>
        </div>

        <Link
          href="/hall-of-fame"
          className="flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-3 text-sm hover:bg-surface-hover"
        >
          <Trophy size={17} className="text-yellow-400" />

          Hall of Fame
        </Link>

      </header>

      {featured ? (
        <>
          <SeasonCard season={featured} />

          <SeasonRewards seasonNumber={featured.number} />
        </>
      ) : (
        <section className="rounded-xl border border-dashed border-border p-12 text-center">

          <Trophy
            size={36}
            className="mx-auto text-subtle"
          />

          <h2 className="mt-4 font-semibold">
            No season scheduled
          </h2>

          <p className="mt-2 text-sm text-muted">
            Check back for the next competitive season.
          </p>

        </section>
      )}

      {seasons.currentSeason &&
        seasons.upcomingSeason && (

        <section className="space-y-4">

          <h2 className="text-base font-semibold">
            Coming next
          </h2>

          <SeasonCard season={seasons.upcomingSeason} />

        </section>

      )}

      <section className="space-y-4">

        <div className="flex items-center gap-2">
          <History size={18} className="text-muted" />

          <h2 className="text-base font-semibold">
            Previous seasons
          </h2>
        </div>

        {seasons.previousSeasons.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted">
            No completed seasons yet.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">

            {seasons.previousSeasons.map((season) => (

              <Link
                key={season.id}
                href={`/seasons/${season.id}`}
                className="flex items-center gap-4 rounded-xl border border-border bg-surface p-5 hover:bg-surface-hover"
              >

                <div className="flex size-12 items-center justify-center rounded-lg bg-background text-primary">
                  <Trophy size={23} />
                </div>

                <div className="flex-1">

                  <p className="text-xs text-muted">
                    Season {String(season.number).padStart(2, "0")}
                  </p>

                  <p className="mt-1 font-medium">
                    {season.name}
                  </p>

                </div>

                <ArrowRight size={18} className="text-muted" />

              </Link>

            ))}

          </div>
        )}

      </section>

    </div>
  );
}

export default function SeasonsPage() {
  return (
    <Suspense
      fallback={
        <div className="animate-pulse space-y-5">
          <div className="h-10 w-64 rounded bg-surface" />
          <div className="h-72 rounded-xl bg-surface" />
          <div className="h-40 rounded-xl bg-surface" />
        </div>
      }
    >
      <SeasonsContent />
    </Suspense>
  );
}
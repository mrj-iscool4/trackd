import { Suspense } from "react";
import Link from "next/link";

import {
  Crown,
  Trophy,
  UserRound,
  BadgeCheck,
  ArrowRight,
} from "lucide-react";

import {
  getHallOfFame,
} from "@/lib/seasons/server";

export const metadata = {
  title: "Hall of Fame | Trackd",
  description:
    "Discover Trackd's greatest competitive season champions.",
};

async function HallOfFameContent() {

  const champions = await getHallOfFame();

  const uniqueChampions = new Set(
    champions.map((player) => player.userId)
  ).size;

  const completedSeasons = new Set(
    champions.map((player) => player.seasonId)
  ).size;

  return (
    <div className="mx-auto max-w-6xl space-y-7">

      <header className="flex items-center gap-4">

        <div className="flex size-14 items-center justify-center rounded-xl border border-yellow-500/20 bg-yellow-500/10 text-yellow-400">
          <Crown size={30} />
        </div>

        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Hall of Fame
          </h1>

          <p className="mt-2 text-sm text-muted">
            Celebrating Trackd’s seasonal champions.
          </p>
        </div>

      </header>

      <div className="grid grid-cols-2 gap-3">

        <article className="rounded-xl border border-border bg-surface p-5">

          <Crown size={22} className="text-yellow-400" />

          <p className="mt-3 text-xs text-muted">
            Unique champions
          </p>

          <p className="mt-2 text-2xl font-bold">
            {uniqueChampions}
          </p>

        </article>

        <article className="rounded-xl border border-border bg-surface p-5">

          <Trophy size={22} className="text-primary" />

          <p className="mt-3 text-xs text-muted">
            Seasons with champions
          </p>

          <p className="mt-2 text-2xl font-bold">
            {completedSeasons}
          </p>

        </article>

      </div>

      {champions.length === 0 ? (

        <div className="rounded-xl border border-dashed border-border p-14 text-center">

          <Crown
            size={40}
            className="mx-auto text-yellow-400/50"
          />

          <h2 className="mt-4 text-lg font-semibold">
            History is waiting to be made.
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
            The first seasonal champion will take
            their place here once Season 01 concludes.
          </p>

          <Link
            href="/seasons"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-background"
          >
            Explore seasons
            <ArrowRight size={16} />
          </Link>

        </div>

      ) : (

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">

          {champions.map((champion) => (

            <article
              key={`${champion.seasonId}-${champion.userId}`}
              className="rounded-xl border border-yellow-500/20 bg-surface p-6 text-center"
            >

              <Crown
                size={28}
                className="mx-auto text-yellow-400"
              />

              <Link
                href={`/profile/${champion.username}`}
                className="group block"
              >

                <div className="mx-auto mt-4 flex size-20 items-center justify-center overflow-hidden rounded-full border-2 border-yellow-400 bg-background">

                  {champion.avatar ? (

                    <img
                      src={champion.avatar}
                      alt=""
                      className="size-full object-cover"
                    />

                  ) : (

                    <UserRound
                      size={32}
                      className="text-muted"
                    />

                  )}

                </div>

                <div className="mt-4 flex items-center justify-center gap-1">

                  <h2 className="font-semibold group-hover:text-primary">
                    {champion.displayName}
                  </h2>

                  {champion.verified && (
                    <BadgeCheck
                      size={16}
                      className="text-primary"
                    />
                  )}

                </div>

                <p className="mt-1 text-xs text-muted">
                  @{champion.username}
                </p>

              </Link>

              <p className="mt-4 text-sm font-medium text-yellow-400">
                {champion.rewardTitle ?? "Season Champion"}
              </p>

              <p className="mt-3 text-2xl font-bold text-primary">
                {champion.score.toLocaleString("en-GB")} XP
              </p>

              <Link
                href={`/seasons/${champion.seasonId}`}
                className="mt-5 inline-flex items-center gap-2 text-xs text-muted hover:text-primary"
              >
                Season {String(champion.seasonNumber).padStart(2, "0")}

                <ArrowRight size={14} />
              </Link>

            </article>

          ))}

        </div>

      )}

    </div>
  );
}

export default function HallOfFamePage() {

  return (
    <Suspense
      fallback={
        <div className="h-96 animate-pulse rounded-xl bg-surface" />
      }
    >
      <HallOfFameContent />
    </Suspense>
  );
}

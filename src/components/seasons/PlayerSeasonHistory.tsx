import Link from "next/link";

import {
  Crown,
  Trophy,
  Medal,
  History,
} from "lucide-react";

import {
  getPlayerSeasonHistory,
} from "@/lib/seasons/server";

const REWARDS = {
  champion: {
    icon: Crown,
    color: "#EAB308",
  },
  elite: {
    icon: Trophy,
    color: "#A855F7",
  },
  contender: {
    icon: Medal,
    color: "#38BDF8",
  },
};

export default async function PlayerSeasonHistory({
  username,
}: {
  username: string;
}) {

  const results = await getPlayerSeasonHistory(username);

  if (results.length === 0) {
    return null;
  }

  const championships = results.filter(
    (result) => result.rank === 1
  ).length;

  const bestRank = Math.min(
    ...results.map((result) => result.rank)
  );

  return (
    <section className="space-y-4">

      <div className="flex items-center gap-2">

        <Trophy size={19} className="text-primary" />

        <h2 className="font-semibold">
          Competitive achievements
        </h2>

      </div>

      <div className="grid grid-cols-3 gap-3">

        {[
          {
            label: "Seasons played",
            value: results.length,
          },
          {
            label: "Championships",
            value: championships,
          },
          {
            label: "Best finish",
            value: `#${bestRank}`,
          },
        ].map((statistic) => (

          <div
            key={statistic.label}
            className="rounded-xl border border-border bg-surface p-4"
          >

            <p className="text-xs text-muted">
              {statistic.label}
            </p>

            <p className="mt-2 text-xl font-semibold">
              {statistic.value}
            </p>

          </div>

        ))}

      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">

        <div className="flex items-center gap-2 border-b border-border p-4">

          <History size={16} className="text-muted" />

          <h3 className="text-sm font-medium">
            Season history
          </h3>

        </div>

        <div className="divide-y divide-border">

          {results.map((result) => {

            const reward = result.rewardType
              ? REWARDS[result.rewardType]
              : null;

            const Icon = reward?.icon ?? Trophy;

            return (
              <Link
                key={result.seasonId}
                href={`/seasons/${result.seasonId}`}
                className="flex items-center gap-3 p-4 hover:bg-surface-hover"
              >

                <div
                  style={{
                    color: reward?.color ?? "#929D91",
                  }}
                  className="flex size-10 items-center justify-center rounded-lg bg-background"
                >
                  <Icon size={21} />
                </div>

                <div className="min-w-0 flex-1">

                  <p className="text-sm font-medium">
                    Season {String(result.seasonNumber).padStart(2, "0")}
                  </p>

                  <p
                    style={{
                      color: reward?.color ?? "#929D91",
                    }}
                    className="mt-1 text-xs"
                  >
                    {result.rewardTitle ?? result.seasonName}
                  </p>

                </div>

                <div className="text-right">

                  <p className="text-sm font-semibold">
                    #{result.rank}
                  </p>

                  <p className="mt-1 text-xs text-primary">
                    {result.score.toLocaleString("en-GB")} XP
                  </p>

                </div>

              </Link>
            );
          })}

        </div>

      </div>

    </section>
  );
}
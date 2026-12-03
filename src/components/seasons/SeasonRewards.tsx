import {
  Crown,
  Trophy,
  Medal,
} from "lucide-react";

const REWARDS = [
  {
    name: "Champion",
    requirement: "1st place",
    color: "#EAB308",
    icon: Crown,
  },
  {
    name: "Elite",
    requirement: "Top 10",
    color: "#A855F7",
    icon: Trophy,
  },
  {
    name: "Contender",
    requirement: "Top 100",
    color: "#38BDF8",
    icon: Medal,
  },
];

export default function SeasonRewards({
  seasonNumber,
}: {
  seasonNumber: number;
}) {
  const prefix = `S${String(seasonNumber).padStart(2, "0")}`;

  return (
    <section className="space-y-4">

      <div>
        <h2 className="text-base font-semibold">
          Exclusive rewards
        </h2>

        <p className="mt-1 text-xs text-muted">
          Earn permanent titles based on your final ranking.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">

        {REWARDS.map((reward) => {
          const Icon = reward.icon;

          return (
            <article
              key={reward.name}
              className="rounded-xl border border-border bg-surface p-5"
            >

              <div
                style={{
                  color: reward.color,
                  backgroundColor: `${reward.color}15`,
                }}
                className="flex size-12 items-center justify-center rounded-lg"
              >
                <Icon size={25} />
              </div>

              <h3
                style={{ color: reward.color }}
                className="mt-4 text-sm font-semibold"
              >
                {prefix} {reward.name}
              </h3>

              <p className="mt-1 text-xs text-muted">
                {reward.requirement}
              </p>

              <p className="mt-4 text-[10px] text-subtle">
                Exclusive seasonal title
              </p>

            </article>
          );
        })}

      </div>

    </section>
  );
}
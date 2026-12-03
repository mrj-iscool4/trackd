import {
  Zap,
  Gamepad2,
  Trophy,
  Target,
  Flame,
  Medal,
  Timer,
  CircleCheck,
} from "lucide-react";

import type { PlayerProfile } from "@/lib/profile";

interface ProfileStatisticsProps {
  profile: PlayerProfile;
}

export default function ProfileStatistics({
  profile,
}: ProfileStatisticsProps) {
  const stats = profile.statistics;

  const played = stats?.games_played ?? 0;
  const won = stats?.games_won ?? 0;
  const lost = stats?.games_lost ?? 0;

  const winRate = played > 0
    ? ((won / played) * 100).toFixed(1)
    : "0";

  const statistics = [
    {
      label: "Total XP",
      value: profile.xp.toLocaleString("en-GB"),
      icon: Zap,
      color: "#24E263",
    },
    {
      label: "Games played",
      value: played.toLocaleString("en-GB"),
      icon: Gamepad2,
      color: "#929D91",
    },
    {
      label: "Games won",
      value: won.toLocaleString("en-GB"),
      icon: Trophy,
      color: "#EAB308",
    },
    {
      label: "Win rate",
      value: `${winRate}%`,
      icon: Target,
      color: "#38BDF8",
    },
    {
      label: "Current streak",
      value: `${stats?.current_streak ?? 0} days`,
      icon: Flame,
      color: "#F97316",
    },
    {
      label: "Longest streak",
      value: `${stats?.longest_streak ?? 0} days`,
      icon: Medal,
      color: "#F59E0B",
    },
    {
      label: "First attempt wins",
      value: stats?.first_attempt_wins ?? 0,
      icon: Timer,
      color: "#A855F7",
    },
    {
      label: "Games lost",
      value: lost.toLocaleString("en-GB"),
      icon: CircleCheck,
      color: "#929D91",
    },
  ];

  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold tracking-tight">
        Player statistics
      </h2>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {statistics.map((statistic) => {
          const Icon = statistic.icon;

          return (
            <div
              key={statistic.label}
              className="rounded-xl border border-border bg-surface p-5"
            >
              <div className="flex items-center gap-2">
                <Icon
                  size={17}
                  strokeWidth={2}
                  style={{ color: statistic.color }}
                  className="shrink-0"
                />

                <span className="text-xs font-medium text-muted">
                  {statistic.label}
                </span>
              </div>

              <p className="mt-4 text-2xl font-semibold tracking-tight tabular-nums">
                {statistic.value}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
import { Suspense } from "react";
import Link from "next/link";

import {
  Users,
  Music,
  CalendarDays,
  CircleCheck,
  ArrowRight,
} from "lucide-react";

import { getAdminOverview } from "@/lib/admin/server";

export const metadata = {
  title: "Administration | Trackd",
  robots: {
    index: false,
    follow: false,
  },
};

async function AdminOverviewContent() {
  const overview = await getAdminOverview();

  const statistics = [
    {
      label: "Registered players",
      value: overview.players,
      icon: Users,
      color: "#38BDF8",
    },
    {
      label: "Music catalogue",
      value: overview.tracks,
      icon: Music,
      color: "#A855F7",
    },
    {
      label: "Today's challenges",
      value: `${overview.todayChallenges}/6`,
      icon: CalendarDays,
      color: "#EAB308",
    },
    {
      label: "Published challenges",
      value: overview.publishedChallenges,
      icon: CircleCheck,
      color: "#24E263",
    },
  ];

  return (
    <div className="space-y-7">

      <div>
        <h2 className="text-xl font-semibold">
          Overview
        </h2>

        <p className="mt-1 text-sm text-muted">
          Monitor your platform and manage daily content.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {statistics.map((statistic) => {
          const Icon = statistic.icon;

          return (
            <article
              key={statistic.label}
              className="rounded-xl border border-border bg-surface p-5"
            >
              <Icon
                size={21}
                style={{ color: statistic.color }}
              />

              <p className="mt-4 text-xs text-muted">
                {statistic.label}
              </p>

              <p className="mt-2 text-2xl font-semibold tabular-nums">
                {statistic.value.toLocaleString("en-GB")}
              </p>
            </article>
          );
        })}
      </div>

      <section>
        <h2 className="mb-4 text-lg font-semibold">
          Quick actions
        </h2>

        <Link
          href="/admin/challenges"
          className="flex items-center gap-4 rounded-xl border border-border bg-surface p-5 transition hover:border-primary/30 hover:bg-surface-hover"
        >
          <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary-muted">
            <CalendarDays
              size={24}
              className="text-primary"
            />
          </div>

          <div className="flex-1">
            <h3 className="text-sm font-semibold">
              Schedule daily challenges
            </h3>

            <p className="mt-1 text-xs text-muted">
              Search Deezer, import songs and configure challenges.
            </p>
          </div>

          <ArrowRight
            size={18}
            className="text-muted"
          />
        </Link>
      </section>

    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="h-72 animate-pulse rounded-xl bg-surface" />
      }
    >
      <AdminOverviewContent />
    </Suspense>
  );
}
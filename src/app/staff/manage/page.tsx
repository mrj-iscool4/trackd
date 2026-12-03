import { Suspense } from "react";

import {
  Users,
  Activity,
  Gamepad2,
  Zap,
  ShieldAlert,
  BadgeCheck,
  CalendarDays,
  Music,
} from "lucide-react";

import {
  requirePermission,
  staffRead,
} from "@/lib/staff/server";

interface Overview {
  players: number;
  activeToday: number;
  gamesCompleted: number;
  totalXP: number;
  activeRestrictions: number;
  verifiedPlayers: number;
  publishedToday: number;
  enabledTracks: number;

  settings: {
    maintenanceMode: boolean;
    registrationEnabled: boolean;
    gameplayEnabled: boolean;
  };
}

export const metadata = {
  title: "Administration | Trackd",
  robots: {
    index: false,
    follow: false,
  },
};

async function OverviewContent() {
  const { user } = await requirePermission("dashboard.view");

  const data = await staffRead<Overview>(
    "admin_get_platform_overview"
  );

  const cards = [
    ["Registered players", data.players, Users],
    ["Active today", data.activeToday, Activity],
    ["Games completed", data.gamesCompleted, Gamepad2],
    ["Total lifetime XP", data.totalXP, Zap],
    ["Account restrictions", data.activeRestrictions, ShieldAlert],
    ["Verified players", data.verifiedPlayers, BadgeCheck],
    ["Published today", data.publishedToday, CalendarDays],
    ["Enabled tracks", data.enabledTracks, Music],
  ] as const;

  return (
    <div className="space-y-6">

      <header>
        <h1 className="text-2xl font-bold">
          Administration overview
        </h1>

        <p className="mt-2 text-sm text-muted">
          Signed in as {user.displayName}. Monitor and manage Trackd.
        </p>
      </header>

      {data.settings.maintenanceMode && (
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-400">
          Maintenance mode is currently enabled.
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">

        {cards.map(([label, value, Icon]) => (
          <article
            key={label}
            className="rounded-xl border border-border bg-surface p-5"
          >
            <Icon size={22} className="text-primary" />

            <p className="mt-4 text-xs text-muted">
              {label}
            </p>

            <p className="mt-2 text-2xl font-semibold tabular-nums">
              {Number(value).toLocaleString("en-GB")}
            </p>
          </article>
        ))}

      </div>

      <section className="rounded-xl border border-border bg-surface p-5">
        <h2 className="font-semibold">
          Platform configuration
        </h2>

        <div className="mt-4 divide-y divide-border">
          {[
            ["Maintenance mode", data.settings.maintenanceMode],
            ["Registration", data.settings.registrationEnabled],
            ["Gameplay", data.settings.gameplayEnabled],
          ].map(([label, enabled]) => (
            <div
              key={String(label)}
              className="flex items-center justify-between py-3 text-sm"
            >
              <span className="text-muted">
                {String(label)}
              </span>

              <span className={
                enabled ? "text-primary" : "text-muted"
              }>
                {enabled ? "Enabled" : "Disabled"}
              </span>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}

export default function StaffOverviewPage() {
  return (
    <Suspense fallback={<div className="text-muted">Loading overview...</div>}>
      <OverviewContent />
    </Suspense>
  );
}
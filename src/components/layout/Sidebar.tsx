"use client";

import {
  House,
  AudioLines,
  Trophy,
  UsersRound,
  CalendarRange,
  Crown,
  Settings,
  Layers,
} from "lucide-react";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  {
    name: "Home",
    href: "/",
    icon: House,
    enabled: true,
  },
  {
    name: "Play",
    href: "/play",
    icon: AudioLines,
    enabled: true,
  },
  {
    name: "Leaderboard",
    href: "/leaderboards",
    icon: Trophy,
    enabled: true,
  },
  {
  name: "Seasons",
  href: "/seasons",
  icon: CalendarRange,
  enabled: true,
},
{
  name: "Hall of Fame",
  href: "/hall-of-fame",
  icon: Crown,
  enabled: true,
},
  {
    name: "Community",
    href: "/community",
    icon: UsersRound,
    enabled: false,
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-50 hidden w-[68px] flex-col items-center border-r border-border bg-background py-4 sm:flex">

      {/* Logo */}
      <Link
        href="/"
        aria-label="Home"
        className="flex size-10 items-center justify-center text-primary"
      >
        <Layers size={26} strokeWidth={2.5} />
      </Link>

      <div className="my-4 h-px w-7 bg-border" />

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-2">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          const classes = `
            flex size-11 items-center justify-center
            rounded-lg transition-colors
            ${
              active
                ? "bg-primary-muted text-primary"
                : "text-muted hover:bg-surface hover:text-foreground"
            }
          `;

          return (
            <div key={item.name} className="group relative">
              {item.enabled ? (
                <Link
                  href={item.href}
                  aria-label={item.name}
                  aria-current={active ? "page" : undefined}
                  className={classes}
                >
                  <Icon size={20} />
                </Link>
              ) : (
                <button
                  disabled
                  aria-label={`${item.name} — Coming soon`}
                  className={`${classes} opacity-50`}
                >
                  <Icon size={20} />
                </button>
              )}

              <span className="pointer-events-none absolute left-full top-1/2 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md border border-border bg-surface px-3 py-2 text-xs font-medium opacity-0 transition group-hover:opacity-100">
                {item.name}
                {!item.enabled && " · Coming soon"}
              </span>
            </div>
          );
        })}
      </nav>

      {/* Settings */}
      <button
        disabled
        title="Settings — Coming soon"
        aria-label="Settings"
        className="flex size-11 items-center justify-center rounded-lg text-muted opacity-50"
      >
        <Settings size={20} />
      </button>
    </aside>
  );
}
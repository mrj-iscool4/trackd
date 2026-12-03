"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  CalendarDays,
  Music,
  Users,
  Bell,
  Trophy,
  ClipboardList,
  CalendarClock,
  Settings,
  ShieldCheck,
} from "lucide-react";

const NAVIGATION = [
  {
    name: "Overview",
    href: "/admin",
    icon: LayoutDashboard,
    enabled: true,
  },
  {
    name: "Daily challenges",
    href: "/admin/challenges",
    icon: CalendarDays,
    enabled: true,
  },
  {
  name: "Scheduler",
  href: "/admin/scheduler",
  icon: CalendarClock,
  enabled: true,
},
{
  name: "Seasons",
  href: "/admin/seasons",
  icon: Trophy,
  enabled: true,
},
{
  name: "Notifications",
  href: "/staff/notifications",
  icon: Bell,
  enabled: true,
},
  {
    name: "Music catalogue",
    href: "/admin/music",
    icon: Music,
    enabled: false,
  },
  {
    name: "Players",
    href: "/admin/players",
    icon: Users,
    enabled: false,
  },
  {
    name: "Achievements",
    href: "/admin/titles",
    icon: Trophy,
    enabled: false,
  },
  {
    name: "Audit logs",
    href: "/admin/audit",
    icon: ClipboardList,
    enabled: false,
  },
  {
    name: "Settings",
    href: "/admin/settings",
    icon: Settings,
    enabled: false,
  },
];

export default function AdminNavigation() {
  const pathname = usePathname();

  return (
    <aside className="min-w-0">

      <div className="mb-5 flex items-center gap-2 px-3">
        <ShieldCheck
          size={20}
          className="text-red-400"
        />

        <span className="text-sm font-semibold">
          Administration
        </span>
      </div>

      <nav
        aria-label="Administration"
        className="flex gap-1 overflow-x-auto lg:flex-col"
      >
        {NAVIGATION.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          const content = (
            <>
              <Icon size={17} className="shrink-0" />

              <span className="flex-1 whitespace-nowrap">
                {item.name}
              </span>
            </>
          );

          if (!item.enabled) {
            return (
              <button
                key={item.href}
                type="button"
                disabled
                title="Coming soon"
                className="flex shrink-0 items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-muted opacity-40"
              >
                {content}
              </button>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`
                flex shrink-0 items-center gap-3
                rounded-lg px-3 py-3 text-sm
                font-medium transition-colors
                ${
                  active
                    ? "bg-primary-muted text-primary"
                    : "text-muted hover:bg-surface hover:text-foreground"
                }
              `}
            >
              {content}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
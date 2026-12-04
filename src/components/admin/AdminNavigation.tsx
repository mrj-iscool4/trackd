"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  CalendarDays,
  CalendarClock,
  Music,
  Users,
  Bell,
  Trophy,
  ClipboardList,
  Settings,
  ShieldCheck,
  ShieldAlert,
  Zap,
  Medal,
  BadgeCheck,
  Activity,
  ArrowLeft,
  Megaphone,
} from "lucide-react";

// ─────────────────────────────────────────
// NAVIGATION
// ─────────────────────────────────────────

const NAVIGATION = [
  {
    category: "General",
    items: [
      {
        name: "Overview",
        href: "/staff/manage",
        icon: LayoutDashboard,
      },
      {
        name: "System health",
        href: "/staff/manage/health",
        icon: Activity,
      },
    ],
  },
  {
    category: "Community",
    items: [
      {
        name: "Players",
        href: "/staff/manage/players",
        icon: Users,
      },
      {
        name: "Moderation",
        href: "/staff/manage/moderation",
        icon: ShieldAlert,
      },
      {
        name: "Staff management",
        href: "/staff/manage/staff",
        icon: ShieldCheck,
      },
      {
        name: "Verification",
        href: "/staff/manage/verification",
        icon: BadgeCheck,
      },
      {
        name: "Notifications",
        href: "/staff/notifications",
        icon: Bell,
      },
    ],
  },
  {
    category: "Game management",
    items: [
      {
        name: "Daily challenges",
        href: "/admin/challenges",
        icon: CalendarDays,
      },
      {
        name: "Scheduler",
        href: "/admin/scheduler",
        icon: CalendarClock,
      },
      {
        name: "Seasons",
        href: "/admin/seasons",
        icon: Trophy,
      },
      {
        name: "Music catalogue",
        href: "/staff/manage/music",
        icon: Music,
      },
      {
        name: "XP management",
        href: "/staff/manage/xp",
        icon: Zap,
      },
      {
        name: "Titles",
        href: "/staff/manage/titles",
        icon: Medal,
      },
    ],
  },
  {
    category: "Advertising",
    items: [
      { name: "Advertising & promotions", href: "/admin/advertising", icon: Megaphone },
    ],
  },
  {
    category: "System",
    items: [
      {
        name: "Audit logs",
        href: "/staff/manage/audit",
        icon: ClipboardList,
      },
      {
        name: "Website settings",
        href: "/staff/manage/settings",
        icon: Settings,
      },
    ],
  },
];

// ─────────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────────

export default function AdminNavigation() {
  const pathname = usePathname();

  return (
    <aside className="min-w-0 space-y-6">

      {/* ── Header ── */}

      <div className="flex items-center gap-2 px-3">
        <ShieldCheck
          size={22}
          className="shrink-0 text-red-400"
        />

        <span className="text-sm font-semibold">
          Administration
        </span>
      </div>

      {/* ── Navigation ── */}

      <nav
        aria-label="Administration"
        className="
          flex gap-5 overflow-x-auto
          lg:flex-col lg:gap-6
          lg:overflow-x-visible
        "
      >
        {NAVIGATION.map((group) => (
          <section
            key={group.category}
            className="shrink-0 space-y-2"
          >

            {/* Category heading */}

            <p className="
              px-3 text-[10px] font-semibold
              uppercase tracking-wider text-subtle
            ">
              {group.category}
            </p>

            {/* Navigation items */}

            <div className="flex gap-1 lg:flex-col">

              {group.items.map((item) => {
                const Icon = item.icon;

                const active =
                  item.href === "/staff/manage"
                    ? pathname === item.href ||
                      pathname === "/admin"
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`
                      flex shrink-0 items-center gap-3
                      rounded-lg px-3 py-2.5 text-sm
                      font-medium transition-colors
                      ${
                        active
                          ? "bg-primary-muted text-primary"
                          : "text-muted hover:bg-surface-hover hover:text-foreground"
                      }
                    `}
                  >
                    <Icon
                      size={17}
                      className="shrink-0"
                    />

                    <span className="flex-1 whitespace-nowrap">
                      {item.name}
                    </span>

                  </Link>
                );
              })}

            </div>

          </section>
        ))}
      </nav>

      {/* ── Return to website ── */}

      <div className="border-t border-border pt-4">

        <Link
          href="/"
          className="
            flex items-center gap-3 rounded-lg
            px-3 py-2.5 text-xs text-muted
            transition-colors
            hover:bg-surface-hover hover:text-foreground
          "
        >
          <ArrowLeft size={16} />
          Return to Trackd
        </Link>

      </div>

    </aside>
  );
}
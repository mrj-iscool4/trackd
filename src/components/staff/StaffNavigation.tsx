"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  ShieldCheck,
  Users,
  ShieldAlert,
  Shield,
  Zap,
  Medal,
  BadgeCheck,
  Music,
  ClipboardList,
  Settings,
  Activity,
  Bell,
  CalendarDays,
  CalendarClock,
  Trophy,
  ArrowLeft,
  type LucideIcon,
} from "lucide-react";

import {
  STAFF_MODULES,
  hasPermission,
} from "@/config/staff";

// ─────────────────────────────────────
// TYPES
// ─────────────────────────────────────

interface NavigationItem {
  name: string;
  href: string;
  icon: LucideIcon;
}

interface StaffNavigationProps {
  permissions: string[];
  role: string;
}

// ─────────────────────────────────────
// MODULE ICONS
// ─────────────────────────────────────

const ICONS: Record<string, LucideIcon> = {
  players: Users,
  moderation: ShieldAlert,
  xp: Zap,
  titles: Medal,
  verification: BadgeCheck,
  staff: ShieldCheck,
  music: Music,
  audit: ClipboardList,
  security: Shield,
  settings: Settings,
  health: Activity,
};

// ─────────────────────────────────────
// NAVIGATION COMPONENT
// ─────────────────────────────────────

export default function StaffNavigation({
  permissions,
  role,
}: StaffNavigationProps) {
  const pathname = usePathname();

  const isOwner = role === "owner";

  const canManageNotifications =
    isOwner || role === "administrator";

  // ───────────────────────────────────
  // BUILD PERMITTED NAVIGATION
  // ───────────────────────────────────

  const items: NavigationItem[] = [
    {
      name: "Overview",
      href: "/staff/manage",
      icon: LayoutDashboard,
    },

    ...STAFF_MODULES
      .filter((item) =>
        hasPermission(
          permissions,
          item.permission
        )
      )
      .map((item) => ({
        name: item.name,
        href: `/staff/manage/${item.id}`,
        icon: ICONS[item.id] ?? ShieldCheck,
      })),

    // Notification management

    ...(canManageNotifications
      ? [
          {
            name: "Notifications",
            href: "/staff/notifications",
            icon: Bell,
          },
        ]
      : []),

    // Owner-only administration

    ...(isOwner
      ? [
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
        ]
      : []),
  ];

  // ───────────────────────────────────
  // RENDER NAVIGATION
  // ───────────────────────────────────

  return (
    <aside className="min-w-0 space-y-5">

      {/* Administration heading */}

      <div className="flex items-center gap-2 px-2">

        <ShieldCheck
          size={23}
          className="shrink-0 text-primary"
          aria-hidden="true"
        />

        <h2 className="font-semibold">
          Administration
        </h2>

      </div>

      {/* Navigation items */}

      <nav
        aria-label="Staff administration navigation"
        className="flex gap-1 overflow-x-auto lg:flex-col"
      >
        {items.map((item) => {
          const Icon = item.icon;

          const active =
            item.href === "/staff/manage"
              ? pathname === item.href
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
                transition-colors
                focus-visible:outline-2
                focus-visible:outline-primary
                ${
                  active
                    ? "bg-primary-muted font-medium text-primary"
                    : "text-muted hover:bg-surface-hover hover:text-foreground"
                }
              `}
            >
              <Icon
                size={17}
                className="shrink-0"
                aria-hidden="true"
              />

              <span className="whitespace-nowrap">
                {item.name}
              </span>

            </Link>
          );
        })}
      </nav>

      {/* Return to main website */}

      <div className="border-t border-border pt-4">

        <Link
          href="/"
          className="
            flex items-center gap-2 rounded-lg
            px-3 py-2 text-xs text-muted
            transition-colors hover:text-foreground
            focus-visible:outline-2
            focus-visible:outline-primary
          "
        >
          <ArrowLeft
            size={15}
            aria-hidden="true"
          />

          Return to Trackd

        </Link>

      </div>

    </aside>
  );
}
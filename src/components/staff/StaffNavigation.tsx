"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  ShieldCheck,
  Users,
  ShieldAlert,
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
} from "lucide-react";

import {
  STAFF_MODULES,
  hasPermission,
} from "@/config/staff";

const ICONS = {
  players: Users,
  moderation: ShieldAlert,
  xp: Zap,
  titles: Medal,
  verification: BadgeCheck,
  staff: ShieldCheck,
  music: Music,
  audit: ClipboardList,
  settings: Settings,
  health: Activity,
};

export default function StaffNavigation({
  permissions,
  role,
}: {
  permissions: string[];
  role: string;
}) {
  const pathname = usePathname();

  const items = [
    {
      name: "Overview",
      href: "/staff/manage",
      icon: LayoutDashboard,
    },

    ...STAFF_MODULES
      .filter((item) =>
        hasPermission(permissions, item.permission)
      )
      .map((item) => ({
        name: item.name,
        href: `/staff/manage/${item.id}`,
        icon: ICONS[item.id],
      })),

    ...(
      role === "owner" || role === "administrator"
        ? [{
            name: "Notifications",
            href: "/staff/notifications",
            icon: Bell,
          }]
        : []
    ),

    ...(
      role === "owner"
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
        : []
    ),
  ];

  return (
    <aside className="space-y-5">
      <div className="flex items-center gap-2 px-2">
        <ShieldCheck size={23} className="text-primary" />
        <h2 className="font-semibold">Administration</h2>
      </div>

      <nav className="flex gap-1 overflow-x-auto lg:flex-col">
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
              className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                active
                  ? "bg-primary-muted font-medium text-primary"
                  : "text-muted hover:bg-surface-hover hover:text-foreground"
              }`}
            >
              <Icon size={17} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <Link
        href="/"
        className="flex items-center gap-2 px-3 text-xs text-muted hover:text-foreground"
      >
        <ArrowLeft size={15} />
        Return to Trackd
      </Link>
    </aside>
  );
}
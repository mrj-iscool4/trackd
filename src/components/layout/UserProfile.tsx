"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import {
  BadgeCheck,
  ChevronDown,
  UserRound,
  Settings,
  LogOut,
  Trophy,
  Bell,
  Zap,
} from "lucide-react";

import { logout } from "@/app/auth/actions";
import type { User, AccountRole } from "@/types/user";

const ROLE_CONFIG: Record<
  AccountRole,
  { name: string; color: string }
> = {
  owner: {
    name: "Owner",
    color: "#EF4444",
  },
  administrator: {
    name: "Administrator",
    color: "#F97316",
  },
  developer: {
    name: "Developer",
    color: "#A855F7",
  },
  moderator: {
    name: "Moderator",
    color: "#3B82F6",
  },
  member: {
    name: "Member",
    color: "#929D91",
  },
};

interface UserProfileProps {
  user: User;
}

export default function UserProfile({
  user,
}: UserProfileProps) {
  const [open, setOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  const role = ROLE_CONFIG[user.role] ?? ROLE_CONFIG.member;

  const rankName = user.title?.name ?? role.name;
  const rankColor = user.title?.color ?? role.color;

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);

    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  return (
    <div className="flex items-center gap-4">

      {/* Notifications */}
      <button
        type="button"
        disabled
        aria-label="Notifications — coming soon"
        className="hidden size-10 items-center justify-center rounded-lg text-muted opacity-50 sm:flex"
      >
        <Bell size={20} />
      </button>

      <div className="hidden h-8 w-px bg-border sm:block" />

      {/* Account */}
      <div ref={containerRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label="Account menu"
          aria-expanded={open}
          className="flex items-center gap-3 rounded-lg p-2 transition hover:bg-surface"
        >
          {/* Profile picture */}
          <div className="relative shrink-0">
            <div className="flex size-11 items-center justify-center overflow-hidden rounded-full border border-border bg-surface-hover">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={`${user.displayName}'s avatar`}
                  className="size-full object-cover"
                />
              ) : (
                <UserRound
                  size={22}
                  className="text-muted"
                />
              )}
            </div>

            {/* Verification */}
            {user.verified && (
              <div
                title="Verified account"
                className="absolute -bottom-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full bg-background"
              >
                <BadgeCheck
                  size={18}
                  className="fill-primary text-background"
                />
              </div>
            )}
          </div>

          {/* Display information */}
          <div className="hidden text-left sm:block">
            <p className="max-w-40 truncate text-sm font-semibold">
              {user.displayName}
            </p>

            <p
              className="mt-0.5 text-xs font-medium"
              style={{ color: rankColor }}
            >
              {rankName}
            </p>
          </div>

          <ChevronDown
            size={15}
            className={`text-muted transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* Dropdown */}
        {open && (
          <div className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-xl border border-border bg-surface shadow-xl">

            {/* Account information */}
            <div className="border-b border-border p-4">
              <p className="truncate text-sm font-semibold">
                {user.displayName}
              </p>

              <p className="mt-1 text-xs text-muted">
                @{user.username}
              </p>

              <p
                className="mt-2 text-xs font-medium"
                style={{ color: role.color }}
              >
                {role.name}
              </p>

              {/* XP */}
              <div className="mt-4 flex items-center justify-between rounded-lg bg-background px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <Zap
                    size={16}
                    className="text-primary"
                  />

                  <span className="text-xs text-muted">
                    Total XP
                  </span>
                </div>

                <span className="text-sm font-semibold tabular-nums">
                  {user.xp.toLocaleString("en-GB")}
                </span>
              </div>
            </div>

            {/* Navigation */}
            <div className="space-y-1 p-2">
              {!user.setupCompleted && (
                <Link
                  href="/account/setup"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-primary hover:bg-surface-hover"
                >
                  <UserRound size={17} />
                  Complete profile
                </Link>
              )}

              <button
                disabled
                className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-muted opacity-50"
              >
                <UserRound size={17} />
                My profile
              </button>

              <button
                disabled
                className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-muted opacity-50"
              >
                <Trophy size={17} />
                My titles
              </button>

              <button
                disabled
                className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-muted opacity-50"
              >
                <Settings size={17} />
                Settings
              </button>
            </div>

            {/* Sign out */}
            <div className="border-t border-border p-2">
              <form action={logout}>
                <button
                  type="submit"
                  className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-red-400 transition hover:bg-red-500/10"
                >
                  <LogOut size={17} />
                  Sign out
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
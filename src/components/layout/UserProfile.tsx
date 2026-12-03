"use client";

import { useEffect, useRef, useState, useId } from "react";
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
  Award,
} from "lucide-react";

import RoleBadge from "@/components/ui/RoleBadge";
import { logout } from "@/app/auth/actions";

import type { User } from "@/types/user";

interface UserProfileProps {
  user: User;
}

export default function UserProfile({
  user,
}: UserProfileProps) {
  const [open, setOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownId = useId();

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
      if (event.key === "Escape" && open) {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);

    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div className="flex items-center gap-4">

      {/* Notifications */}
      <button
        type="button"
        disabled
        title="Notifications — coming soon"
        aria-label="Notifications — coming soon"
        className="hidden size-10 items-center justify-center rounded-lg text-muted opacity-50 sm:flex"
      >
        <Bell size={20} />
      </button>

      {/* Separator */}
      <div className="hidden h-8 w-px bg-border sm:block" />

      {/* Account container */}
      <div ref={containerRef} className="relative">

        {/* Account trigger */}
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label="Account menu"
          aria-expanded={open}
          aria-controls={open ? dropdownId : undefined}
          className={`
            flex items-center gap-3 rounded-lg p-2
            transition-colors hover:bg-surface
            ${open ? "bg-surface" : ""}
          `}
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

            {/* Verification badge */}
            {user.verified && (
              <div
                title="Verified account"
                className="absolute -bottom-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full bg-background"
              >
                <BadgeCheck
                  size={18}
                  className="fill-primary text-background"
                  aria-label="Verified account"
                />
              </div>
            )}
          </div>

          {/* Display information */}
          <div className="hidden min-w-0 text-left sm:block">
            <p className="max-w-40 truncate text-sm font-semibold">
              {user.displayName}
            </p>

            <div className="mt-0.5 flex items-center">
              <RoleBadge
                role={user.role}
                size="sm"
              />
            </div>
          </div>

          {/* Dropdown indicator */}
          <ChevronDown
            size={15}
            className={`
              shrink-0 text-muted transition-transform
              ${open ? "rotate-180" : ""}
            `}
          />
        </button>

        {/* Account dropdown */}
        {open && (
          <div
            id={dropdownId}
            className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-xl border border-border bg-surface shadow-xl"
          >

            {/* Account information */}
            <div className="border-b border-border p-4">

              <p className="truncate text-sm font-semibold">
                {user.displayName}
              </p>

              <p className="mt-1 truncate text-xs text-muted">
                @{user.username}
              </p>

              {/* Account role */}
              <div className="mt-3">
                <RoleBadge
                  role={user.role}
                  variant="badge"
                  size="sm"
                />
              </div>

              {/* Equipped profile title */}
              {user.title && (
                <div
                  className="mt-3 flex items-center gap-1.5 text-xs font-medium"
                  style={{ color: user.title.color }}
                >
                  <Award size={14} strokeWidth={2} />

                  <span className="truncate">
                    {user.title.name}
                  </span>
                </div>
              )}

              {/* Total XP */}
              <div className="mt-4 flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2.5">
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

            {/* Account navigation */}
            <div className="space-y-1 p-2">

              {!user.setupCompleted && (
                <Link
                  href="/account/setup"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-primary transition hover:bg-surface-hover"
                >
                  <UserRound size={17} />
                  Complete profile
                </Link>
              )}

              <button
                type="button"
                disabled
                title="Coming soon"
                className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-muted opacity-50"
              >
                <UserRound size={17} />
                My profile
              </button>

              <button
                type="button"
                disabled
                title="Coming soon"
                className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-muted opacity-50"
              >
                <Trophy size={17} />
                My titles
              </button>

              <button
                type="button"
                disabled
                title="Coming soon"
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
                  className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-red-400 transition-colors hover:bg-red-500/10"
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
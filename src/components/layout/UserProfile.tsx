"use client";

import { useEffect, useRef, useState, useId } from "react";
import Link from "next/link";

import {
  ChevronDown,
  UserRound,
  Settings,
  LogOut,
  Trophy,
  Bell,
  ShieldCheck,
  Zap,
} from "lucide-react";

import Avatar from "@/components/ui/Avatar";
import RoleBadge from "@/components/ui/RoleBadge";
import TitleBadge from "@/components/ui/TitleBadge";
import LevelProgress from "@/components/ui/LevelProgress";

import { logout } from "@/app/auth/actions";
import type { User } from "@/types/user";

// ─────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────

interface UserProfileProps {
  user: User;
}

// ─────────────────────────────────────────
// STYLING
// ─────────────────────────────────────────

const menuItemClass = `
  flex w-full items-center gap-3 rounded-md
  px-3 py-2.5 text-sm text-muted
  transition-colors
  hover:bg-surface-hover hover:text-foreground
`;

const disabledItemClass = `
  flex w-full items-center gap-3 rounded-md
  px-3 py-2.5 text-sm text-muted
  cursor-not-allowed opacity-40
`;

// ─────────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────────

export default function UserProfile({
  user,
}: UserProfileProps) {
  const [open, setOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const dropdownId = useId();

  // Close the dropdown when clicking outside
  // or pressing Escape.

  useEffect(() => {
    if (!open) return;

    function handleClick(event: PointerEvent) {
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
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handleClick);
    document.addEventListener("keydown", handleKey);

    return () => {
      document.removeEventListener("pointerdown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div className="flex items-center gap-4">

      {/* ── Notifications ── */}

      <button
        type="button"
        disabled
        title="Notifications — coming soon"
        aria-label="Notifications — coming soon"
        className="hidden size-10 items-center justify-center rounded-lg text-muted opacity-40 sm:flex"
      >
        <Bell size={20} />
      </button>

      {/* Separator */}

      <div className="hidden h-8 w-px bg-border sm:block" />

      {/* ── Account container ── */}

      <div
        ref={containerRef}
        className="relative"
      >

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

          {/* Reusable profile picture */}

          <Avatar
            src={user.avatar}
            name={user.displayName}
            verified={user.verified}
            size="md"
          />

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
              duration-200
              ${open ? "rotate-180" : ""}
            `}
          />

        </button>

        {/* ── Account dropdown ── */}

        {open && (
          <div
            id={dropdownId}
            className="
              absolute right-0 top-full z-50 mt-3
              w-72 max-w-[calc(100vw-2rem)]
              overflow-hidden rounded-xl
              border border-border bg-surface
              shadow-xl
            "
          >

            {/* Account identity */}

            <div className="border-b border-border p-4">

              <div className="flex items-center gap-3">
                <Avatar
                  src={user.avatar}
                  name={user.displayName}
                  verified={user.verified}
                  size="md"
                />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {user.displayName}
                  </p>

                  <p className="mt-1 truncate text-xs text-muted">
                    @{user.username}
                  </p>
                </div>
              </div>

              {/* Account role and equipped title */}

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <RoleBadge
                  role={user.role}
                  variant="badge"
                  size="sm"
                />

                {user.title && (
                  <TitleBadge
                    title={user.title}
                    variant="badge"
                    size="sm"
                  />
                )}
              </div>

              {/* Player progression */}

              <div className="mt-4 rounded-lg border border-border bg-background p-3">

                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap
                      size={15}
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

                <LevelProgress
                  xp={user.xp}
                  compact
                />

              </div>
            </div>

            {/* ── Account navigation ── */}

            <div className="space-y-1 p-2">

              {user.setupCompleted ? (
                <Link
                  href={`/profile/${user.username}`}
                  onClick={() => setOpen(false)}
                  className={menuItemClass}
                >
                  <UserRound size={17} />
                  My profile
                </Link>
              ) : (
                <Link
                  href="/account/setup"
                  onClick={() => setOpen(false)}
                  className={`
                    ${menuItemClass}
                    font-medium text-primary
                  `}
                >
                  <UserRound size={17} />
                  Complete profile
                </Link>
              )}

              {/* Titles — awaiting implementation */}

{user.setupCompleted ? (
  <Link
    href="/account/titles"
    onClick={() => setOpen(false)}
    className={menuItemClass}
  >
    <Trophy size={17} />
    My titles
  </Link>
) : (
  <button
    type="button"
    disabled
    title="Complete your profile first"
    className={disabledItemClass}
  >
    <Trophy size={17} />
    My titles
  </button>
)}

              {/* Account settings */}

              {user.setupCompleted ? (
                <Link
                  href="/account/settings"
                  onClick={() => setOpen(false)}
                  className={menuItemClass}
                >
                  <Settings size={17} />
                  Settings
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  title="Complete your profile first"
                  className={disabledItemClass}
                >
                  <Settings size={17} />
                  Settings
                </button>
              )}

            </div>

            {/* ── Administration ── */}

            {user.role === "owner" && (
  <>
    <div className="my-2 border-t border-border" />

    <Link
      href="/admin"
      onClick={() => setOpen(false)}
      className="
        flex w-full items-center gap-3
        rounded-md px-3 py-2.5
        text-sm font-medium text-red-400
        transition-colors hover:bg-red-500/10
      "
    >
      <ShieldCheck size={17} />
      Administration
    </Link>
  </>
)}

            {/* ── Sign out ── */}

            <div className="border-t border-border p-2">
              <form action={logout}>
                <button
                  type="submit"
                  className="
                    flex w-full items-center gap-3
                    rounded-md px-3 py-2.5
                    text-sm text-red-400
                    transition-colors
                    hover:bg-red-500/10
                  "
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
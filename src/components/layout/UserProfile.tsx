"use client";

import {
  useEffect,
  useRef,
  useState,
  useId,
} from "react";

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
import NotificationBell from "@/components/notifications/NotificationBell";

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

const staffItemClass = `
  flex w-full items-center gap-3 rounded-md
  px-3 py-2.5 text-sm font-medium text-red-400
  transition-colors hover:bg-red-500/10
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

  // ───────────────────────────────────────
  // PERMISSIONS
  // ───────────────────────────────────────

  const isOwner =
    user.setupCompleted && user.role === "owner";

  const canManageNotifications =
    user.setupCompleted &&
    (
      user.role === "owner" ||
      user.role === "administrator"
    );

  // ───────────────────────────────────────
  // DROPDOWN HANDLING
  // ───────────────────────────────────────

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

  function closeMenu() {
    setOpen(false);
  }

  return (
    <div className="flex items-center gap-4">

      {/* ── Notifications ── */}

      <NotificationBell key={user.id} />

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
              max-h-[calc(100dvh-6rem)]
              overflow-y-auto rounded-xl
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
                  onClick={closeMenu}
                  className={menuItemClass}
                >
                  <UserRound size={17} />
                  My profile
                </Link>
              ) : (
                <Link
                  href="/account/setup"
                  onClick={closeMenu}
                  className={`
                    ${menuItemClass}
                    font-medium text-primary
                  `}
                >
                  <UserRound size={17} />
                  Complete profile
                </Link>
              )}

              {/* Titles */}

              {user.setupCompleted ? (
                <Link
                  href="/account/titles"
                  onClick={closeMenu}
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

              {/* Notifications */}

              <Link
                href="/notifications"
                onClick={closeMenu}
                className={menuItemClass}
              >
                <Bell size={17} />
                Notifications
              </Link>

              {/* Account settings */}

              {user.setupCompleted ? (
                <Link
                  href="/account/settings"
                  onClick={closeMenu}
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

            {/* ── Staff administration ── */}

            {(isOwner || canManageNotifications) && (
              <div className="space-y-1 border-t border-border p-2">

                <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-subtle">
                  Staff tools
                </p>

                {/* Owner-only administration */}

                {isOwner && (
                  <Link
                    href="/admin"
                    onClick={closeMenu}
                    className={staffItemClass}
                  >
                    <ShieldCheck size={17} />
                    Administration
                  </Link>
                )}

                {/* Owner and Administrator notifications */}

                {canManageNotifications && (
                  <Link
                    href="/staff/notifications"
                    onClick={closeMenu}
                    className={staffItemClass}
                  >
                    <Bell size={17} />
                    Notification management
                  </Link>
                )}

              </div>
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
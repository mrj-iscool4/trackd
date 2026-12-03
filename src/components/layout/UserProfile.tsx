"use client";

import { useEffect, useRef, useState } from "react";

import {
  BadgeCheck,
  ChevronDown,
  UserRound,
  Settings,
  LogOut,
} from "lucide-react";

import type { User } from "@/types/user";

interface UserProfileProps {
  user: User;
}

export default function UserProfile({
  user,
}: UserProfileProps) {
  const [open, setOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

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
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label="Account menu"
        aria-expanded={open}
        aria-controls="account-dropdown"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-3 rounded-lg p-2 transition hover:bg-surface"
      >
        {/* Avatar */}
        <div className="relative shrink-0">
          <div className="flex size-10 items-center justify-center overflow-hidden rounded-full bg-surface-hover">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={`${user.displayName}'s avatar`}
                className="size-full object-cover"
              />
            ) : (
              <UserRound size={21} className="text-muted" />
            )}
          </div>

          {/* Verification badge */}
          {user.verified && (
            <div
              title="Verified account"
              aria-label="Verified account"
              className="absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full bg-background"
            >
              <BadgeCheck
                size={17}
                className="fill-primary text-background"
                strokeWidth={2}
              />
            </div>
          )}
        </div>

        {/* Account information */}
        <div className="hidden text-left sm:block">
          <p className="max-w-40 truncate text-sm font-semibold">
            {user.displayName}
          </p>

          <p className="mt-0.5 text-xs text-muted">
            {user.rank}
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
        <div
          id="account-dropdown"
          className="absolute right-0 top-full z-50 mt-2 w-56 rounded-lg border border-border bg-surface p-1.5 shadow-lg"
        >
          <div className="border-b border-border px-3 py-3">
            <p className="truncate text-sm font-semibold">
              {user.displayName}
            </p>

            <p className="text-xs text-muted">
              @{user.username}
            </p>
          </div>

          <div className="space-y-1 py-1.5">
            <button
              disabled
              className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-muted opacity-50"
            >
              <UserRound size={16} />
              My profile
            </button>

            <button
              disabled
              className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-muted opacity-50"
            >
              <Settings size={16} />
              Settings
            </button>
          </div>

          <div className="border-t border-border pt-1.5">
            <button
              disabled
              className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-red-400 opacity-50"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
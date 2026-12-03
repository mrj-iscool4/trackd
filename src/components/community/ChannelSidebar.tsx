
"use client";

import { useState } from "react";
import Link from "next/link";

import {
  Hash,
  Megaphone,
  BookOpen,
  ChevronDown,
  MessagesSquare,
  LockKeyhole,
  BellOff,
  BadgeCheck,
  X,
  ShieldCheck,
} from "lucide-react";

import type {
  CommunityCategory,
  CommunityViewer,
} from "@/types/community";

interface ChannelSidebarProps {
  categories: CommunityCategory[];

  unread: Record<string, number>;

  viewer: CommunityViewer;

  selectedChannelId: string | null;

  mobileOpen: boolean;

  onSelect: (id: string) => void;

  onClose: () => void;
}

export default function ChannelSidebar({
  categories,
  unread,
  viewer,
  selectedChannelId,
  mobileOpen,
  onSelect,
  onClose,
}: ChannelSidebarProps) {
  const [collapsed, setCollapsed] =
    useState<string[]>([]);

  function toggleCategory(id: string) {
    setCollapsed((current) =>
      current.includes(id)
        ? current.filter(
            (item) => item !== id
          )
        : [...current, id]
    );
  }

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close channel sidebar"
          onClick={onClose}
          className="
            absolute inset-0 z-30
            bg-black/60 md:hidden
          "
        />
      )}

      <aside
        className={`
          absolute inset-y-0 left-0 z-40
          w-64 shrink-0 flex-col
          border-r border-border
          bg-background
          md:static md:z-auto md:flex
          ${
            mobileOpen
              ? "flex"
              : "hidden"
          }
        `}
      >
        <header className="
          flex h-16 shrink-0 items-center
          justify-between border-b
          border-border px-5
        ">
          <div className="
            flex items-center gap-3
          ">
            <div className="
              flex size-9 items-center
              justify-center rounded-lg
              bg-primary/10 text-primary
            ">
              <MessagesSquare size={19} />
            </div>

            <div>
              <h1 className="
                text-sm font-semibold
              ">
                Community
              </h1>

              <p className="
                text-[11px] text-muted
              ">
                Connect. Discover. Play.
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close navigation"
            onClick={onClose}
            className="
              text-muted hover:text-foreground
              md:hidden
            "
          >
            <X size={18} />
          </button>
        </header>

        <nav className="
          flex-1 space-y-6
          overflow-y-auto px-3 py-5
        ">
          {categories.map((category) => {
            const isCollapsed =
              collapsed.includes(
                category.id
              );

            return (
              <section key={category.id}>
                <button
                  type="button"
                  onClick={() =>
                    toggleCategory(category.id)
                  }
                  aria-expanded={!isCollapsed}
                  className="
                    mb-2 flex w-full items-center
                    gap-1.5 px-2 text-[11px]
                    font-semibold uppercase
                    tracking-wider text-subtle
                    hover:text-foreground
                  "
                >
                  <ChevronDown
                    size={12}
                    className={`
                      transition-transform
                      ${
                        isCollapsed
                          ? "-rotate-90"
                          : ""
                      }
                    `}
                  />

                  {category.name}
                </button>

                {!isCollapsed && (
                  <div className="space-y-0.5">
                    {category.channels.map(
                      (channel) => {
                        const active =
                          selectedChannelId ===
                          channel.id;

                        const Icon =
                          channel.type ===
                          "announcement"
                            ? Megaphone
                            : channel.type ===
                                "rules"
                              ? BookOpen
                              : Hash;

                        return (
                          <button
                            type="button"
                            key={channel.id}
                            aria-current={
                              active
                                ? "page"
                                : undefined
                            }
                            onClick={() => {
                              onSelect(
                                channel.id
                              );

                              onClose();
                            }}
                            className={`
                              group flex w-full
                              items-center gap-2.5
                              rounded-lg px-3 py-2.5
                              text-left text-sm
                              transition-colors
                              ${
                                active
                                  ? "bg-primary/10 font-medium text-primary"
                                  : "text-muted hover:bg-surface-hover hover:text-foreground"
                              }
                            `}
                          >
                            <Icon
                              size={17}
                              className="shrink-0"
                            />

                            <span className="
                              min-w-0 flex-1 truncate
                            ">
                              {channel.name}
                            </span>

                            {channel.muted && (
                              <BellOff
                                size={12}
                                className="shrink-0"
                              />
                            )}

                            {(unread[channel.id] ?? 0) > 0 && (
                              <span className="min-w-5 rounded-full bg-primary px-1.5 py-0.5 text-center text-[10px] font-semibold text-background">
                                {(unread[channel.id] ?? 0) > 99 ? "99+" : unread[channel.id]}
                              </span>
                            )}

                            {channel.locked && (
                              <LockKeyhole
                                size={12}
                                className="shrink-0"
                              />
                            )}
                          </button>
                        );
                      }
                    )}
                  </div>
                )}
              </section>
            );
          })}

          {viewer.role !== "member" && (
            <Link
              href="/community/admin"
              onClick={onClose}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
            >
              <ShieldCheck size={17} />
              Staff administration
            </Link>
          )}
        </nav>

        <div className="
          flex shrink-0 items-center gap-3
          border-t border-border p-4
        ">
          <div className="
            flex size-10 shrink-0
            items-center justify-center
            overflow-hidden rounded-full
            bg-surface font-semibold
            text-primary
          ">
            {viewer.avatarUrl ? (
              <img
                src={viewer.avatarUrl}
                alt=""
                className="
                  size-full object-cover
                "
              />
            ) : (
              viewer.displayName
                .charAt(0)
                .toUpperCase()
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="
              flex items-center gap-1
            ">
              <span className="
                truncate text-sm font-medium
              ">
                {viewer.displayName}
              </span>

              {viewer.verified && (
                <BadgeCheck
                  size={14}
                  className="
                    shrink-0 text-primary
                  "
                />
              )}
            </div>

            <p className="
              truncate text-xs text-subtle
            ">
              @{viewer.username}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}

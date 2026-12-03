
"use client";

import {
  AtSign,
  BadgeCheck,
  LoaderCircle,
} from "lucide-react";

import type {
  CommunityViewer,
  CommunityRole,
} from "@/types/community";

const ROLE_COLOURS: Record<
  CommunityRole,
  string
> = {
  owner: "#24E263",
  administrator: "#F59E0B",
  developer: "#38BDF8",
  moderator: "#A78BFA",
  member: "",
};

interface MentionPickerProps {
  query: string;
  players: CommunityViewer[];
  selectedIndex: number;
  loading: boolean;
  onSelect: (player: CommunityViewer) => void;
}

export default function MentionPicker({
  query,
  players,
  selectedIndex,
  loading,
  onSelect,
}: MentionPickerProps) {
  return (
    <div className="
      absolute bottom-full left-0 right-0
      z-40 mb-2 overflow-hidden rounded-xl
      border border-border bg-background
      shadow-2xl
    ">
      <header className="
        flex items-center gap-2
        border-b border-border
        px-4 py-3 text-xs text-muted
      ">
        <AtSign
          size={15}
          className="text-primary"
        />

        <span className="
          font-semibold uppercase
          tracking-wider
        ">
          {query
            ? `Members matching @${query}`
            : "Mention a player"}
        </span>
      </header>

      <div
        role="listbox"
        aria-label="Mention suggestions"
        className="max-h-72 overflow-y-auto p-2"
      >
        {query.length < 2 ? (
          <p className="p-3 text-xs text-muted">
            Type at least two characters to
            search for a player.
          </p>
        ) : loading ? (
          <div className="
            flex items-center gap-2
            p-3 text-xs text-muted
          ">
            <LoaderCircle
              size={15}
              className="animate-spin"
            />
            Searching players...
          </div>
        ) : players.length === 0 ? (
          <p className="p-3 text-xs text-muted">
            No available players found.
          </p>
        ) : (
          players.map((player, index) => (
            <button
              key={player.id}
              type="button"
              role="option"
              aria-selected={
                selectedIndex === index
              }
              onMouseDown={(event) =>
                event.preventDefault()
              }
              onClick={() => onSelect(player)}
              className={`
                flex w-full items-center
                gap-3 rounded-lg p-2.5
                text-left transition-colors
                ${
                  selectedIndex === index
                    ? "bg-primary/10"
                    : "hover:bg-surface-hover"
                }
              `}
            >
              <div className="
                flex size-9 shrink-0
                items-center justify-center
                overflow-hidden rounded-full
                bg-surface font-semibold
                text-primary
              ">
                {player.avatarUrl ? (
                  <img
                    src={player.avatarUrl}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : (
                  player.displayName[0]?.toUpperCase()
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="
                  flex items-center gap-1.5
                ">
                  <span
                    className="
                      truncate text-sm font-medium
                    "
                    style={{
                      color:
                        ROLE_COLOURS[player.role] ||
                        undefined,
                    }}
                  >
                    {player.displayName}
                  </span>

                  {player.verified && (
                    <BadgeCheck
                      size={14}
                      className="
                        shrink-0 text-primary
                      "
                    />
                  )}
                </div>

                <p className="
                  truncate text-xs text-muted
                ">
                  @{player.username}
                </p>
              </div>

              {player.role !== "member" && (
                <span
                  className="
                    text-[10px] font-semibold
                    uppercase
                  "
                  style={{
                    color:
                      ROLE_COLOURS[player.role],
                  }}
                >
                  {player.role}
                </span>
              )}
            </button>
          ))
        )}
      </div>

      <footer className="
        border-t border-border
        px-4 py-2 text-[10px] text-subtle
      ">
        ↑ ↓ Navigate · Enter or Tab to select
        · Esc to dismiss
      </footer>
    </div>
  );
}

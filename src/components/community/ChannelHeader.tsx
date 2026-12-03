
"use client";

import {
  Hash,
  Megaphone,
  BookOpen,
  Menu,
  RefreshCw,
  Wifi,
  WifiOff,
  LoaderCircle,
  Timer,
  Bell,
  Pin,
  UserRoundX,
} from "lucide-react";

import type {
  CommunityChannel,
  CommunityConnectionStatus,
} from "@/types/community";
import type { OnlineMember } from "@/types/community-room";
import type { CommunityUtility } from "./CommunityUtilityDialog";

interface ChannelHeaderProps {
  channel: CommunityChannel;

  status: CommunityConnectionStatus;

  refreshing: boolean;

  members?: OnlineMember[];

  onOpenSidebar: () => void;

  onRefresh: () => void;
  onOpenUtility: (utility: CommunityUtility) => void;
}

export default function ChannelHeader({
  channel,
  status,
  refreshing,
  members = [],
  onOpenSidebar,
  onRefresh,
  onOpenUtility,
}: ChannelHeaderProps) {
  const Icon =
    channel.type === "announcement"
      ? Megaphone
      : channel.type === "rules"
        ? BookOpen
        : Hash;

  const connected =
    status === "connected";

  const connecting =
    status === "connecting" ||
    status === "reconnecting";

  const ConnectionIcon = connected
    ? Wifi
    : connecting
      ? LoaderCircle
      : WifiOff;

  const connectionLabel = connected
    ? "Connected"
    : connecting
      ? "Connecting"
      : "Disconnected";

  return (
    <header className="
      flex h-16 shrink-0 items-center
      gap-3 border-b border-border
      bg-background px-4 sm:px-5
    ">
      <button
        type="button"
        onClick={onOpenSidebar}
        aria-label="Open channels"
        className="
          rounded-lg p-2 text-muted
          hover:bg-surface-hover
          md:hidden
        "
      >
        <Menu size={20} />
      </button>

      <button type="button" title="Mention inbox" aria-label="Open mention inbox" onClick={() => onOpenUtility("inbox")} className="rounded-lg p-2 text-muted hover:bg-surface-hover hover:text-foreground">
        <Bell size={17} />
      </button>
      <button type="button" title="Pinned messages" aria-label="Open pinned messages" onClick={() => onOpenUtility("pins")} className="rounded-lg p-2 text-muted hover:bg-surface-hover hover:text-foreground">
        <Pin size={17} />
      </button>
      <button type="button" title="Blocked players" aria-label="Manage blocked players" onClick={() => onOpenUtility("blocks")} className="rounded-lg p-2 text-muted hover:bg-surface-hover hover:text-foreground">
        <UserRoundX size={17} />
      </button>

      <Icon
        size={23}
        className="shrink-0 text-muted"
      />

      <div className="min-w-0 flex-1">
        <div className="
          flex items-center gap-2
        ">
          <h2 className="
            truncate text-sm font-semibold
          ">
            {channel.name}
          </h2>

          {channel.slowModeSeconds > 0 && (
            <span
              title={`Slow mode: ${channel.slowModeSeconds}s`}
              className="
                hidden items-center gap-1
                text-[10px] text-subtle
                sm:flex
              "
            >
              <Timer size={12} />

              {channel.slowModeSeconds}s
            </span>
          )}
        </div>

        <p className="
          truncate text-xs text-muted
        ">
          {channel.description}
        </p>
      </div>

      <div
        title={connectionLabel}
        aria-label={connectionLabel}
        className={`
          flex shrink-0 items-center gap-1.5
          text-xs
          ${
            connected
              ? "text-primary"
              : "text-muted"
          }
        `}
      >
        <ConnectionIcon
          size={15}
          className={
            connecting
              ? "animate-spin"
              : ""
          }
        />

        <span className="hidden lg:block">
          {connectionLabel}
        </span>
      </div>

      {members.length > 0 && (
        <div
          className="hidden max-w-40 flex-col items-end truncate text-[10px] text-muted sm:flex"
          title={members.filter((member) => member.typing).map((member) => member.displayName).join(", ") || `${members.length} members online`}
          aria-label={`${members.length} members online${members.some((member) => member.typing) ? `; ${members.filter((member) => member.typing).map((member) => member.displayName).join(", ")} typing` : ""}`}
        >
          <span>{members.length} online</span>
          {members.some((member) => member.typing) && (
            <span className="truncate text-primary">
              {members.filter((member) => member.typing).slice(0, 2).map((member) => member.displayName).join(", ")} typing…
            </span>
          )}
        </div>
      )}

      <div className="
        mx-1 h-6 w-px bg-border
      " />

      <button
        type="button"
        title="Refresh messages"
        aria-label="Refresh messages"
        disabled={refreshing}
        onClick={onRefresh}
        className="
          rounded-lg p-2 text-muted
          hover:bg-surface-hover
          hover:text-foreground
          disabled:opacity-50
        "
      >
        <RefreshCw
          size={17}
          className={
            refreshing
              ? "animate-spin"
              : ""
          }
        />
      </button>
    </header>
  );
}

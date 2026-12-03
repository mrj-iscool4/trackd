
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
} from "lucide-react";

import type {
  CommunityChannel,
  CommunityConnectionStatus,
} from "@/types/community";

interface ChannelHeaderProps {
  channel: CommunityChannel;

  status: CommunityConnectionStatus;

  refreshing: boolean;

  onOpenSidebar: () => void;

  onRefresh: () => void;
}

export default function ChannelHeader({
  channel,
  status,
  refreshing,
  onOpenSidebar,
  onRefresh,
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

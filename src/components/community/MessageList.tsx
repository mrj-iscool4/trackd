
"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import {
  Hash,
  LoaderCircle,
  ArrowDown,
  RotateCcw,
  X,
} from "lucide-react";

import MessageItem from "./MessageItem";
import type { ModerationTarget } from "./CommunityModeration";

import type {
  CommunityChannel,
  CommunityMessage,
  CommunityViewer,
  ActiveCommunityMessage,
  PendingCommunityMessage,
} from "@/types/community";
import type { RoomMessage } from "@/types/community-room";

// =========================================
// TYPES
// =========================================

interface MessageListProps {
  channel: CommunityChannel;
  viewer: CommunityViewer;

  messages: RoomMessage[];
  pending: PendingCommunityMessage[];

  hasMore: boolean;
  loadingOlder: boolean;

  onLoadOlder: () => Promise<void>;

  onReply: (
    message: ActiveCommunityMessage
  ) => void;

  onEdit: (
    id: string,
    content: string
  ) => Promise<boolean>;

  onDelete: (id: string) => void;

  onRetry: (id: string) => void;

  onDiscard: (id: string) => void;

  onReactionUpdate: (
    message: CommunityMessage
  ) => void;

  onReactionError: (
    error: string
  ) => void;

  onModeration: (target: ModerationTarget) => void;

  onTogglePin: (message: CommunityMessage) => void;
}

// =========================================
// DATE UTILITIES
// =========================================

function dateKey(date: string) {
  return new Date(date).toDateString();
}

function dateLabel(date: string) {
  return new Date(date).toLocaleDateString(
    "en-GB",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );
}

// =========================================
// MESSAGE GROUPING
// =========================================

function shouldGroup(
  current: CommunityMessage,
  previous?: CommunityMessage
) {
  if (
    !previous ||
    current.deleted ||
    previous.deleted ||
    current.replyTo ||
    current.pinned ||
    !current.author.id ||
    current.author.id !== previous.author.id ||
    dateKey(current.createdAt) !==
      dateKey(previous.createdAt)
  ) {
    return false;
  }

  return (
    new Date(current.createdAt).getTime() -
      new Date(previous.createdAt).getTime() <
    5 * 60 * 1000
  );
}

// =========================================
// MESSAGE LIST
// =========================================

export default function MessageList({
  channel,
  viewer,
  messages,
  pending,
  hasMore,
  loadingOlder,
  onLoadOlder,
  onReply,
  onEdit,
  onDelete,
  onRetry,
  onDiscard,
  onReactionUpdate,
  onReactionError,
  onModeration,
  onTogglePin,
}: MessageListProps) {
  const containerRef =
    useRef<HTMLDivElement>(null);

  const bottomRef =
    useRef<HTMLDivElement>(null);

  const stickToBottom = useRef(true);

  const olderLock = useRef(false);

  const previousHeight = useRef(0);

  const [showJump, setShowJump] =
    useState(false);

  // =======================================
  // SCROLL TO LATEST MESSAGE
  // =======================================

  function scrollToBottom(
    behavior: ScrollBehavior = "auto"
  ) {
    bottomRef.current?.scrollIntoView({
      behavior,
      block: "end",
    });

    stickToBottom.current = true;
  }

  // =======================================
  // INITIAL SCROLL
  // =======================================

  useLayoutEffect(() => {
    scrollToBottom();
  }, []);

  // =======================================
  // PRESERVE SCROLL POSITION
  // =======================================

  useLayoutEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    if (previousHeight.current > 0) {
      const difference =
        container.scrollHeight -
        previousHeight.current;

      container.scrollTop += difference;

      previousHeight.current = 0;

      return;
    }

    if (stickToBottom.current) {
      scrollToBottom();
    }
  }, [messages, pending]);

  // =======================================
  // LOAD OLDER MESSAGES
  // =======================================

  async function loadOlder() {
    const container = containerRef.current;

    if (
      !container ||
      loadingOlder ||
      olderLock.current ||
      !hasMore
    ) {
      return;
    }

    olderLock.current = true;

    stickToBottom.current = false;

    previousHeight.current =
      container.scrollHeight;

    try {
      await onLoadOlder();
    } finally {
      olderLock.current = false;
    }
  }

  // =======================================
  // SCROLL HANDLER
  // =======================================

  function handleScroll() {
    const container = containerRef.current;

    if (!container) return;

    const distance =
      container.scrollHeight -
      container.scrollTop -
      container.clientHeight;

    const nearBottom = distance < 100;

    stickToBottom.current = nearBottom;

    setShowJump(!nearBottom);

    if (
      container.scrollTop < 80 &&
      hasMore &&
      !loadingOlder
    ) {
      void loadOlder();
    }
  }

  // =======================================
  // OPTIMISTIC MESSAGE SCROLL
  // =======================================

  useEffect(() => {
    if (pending.length > 0) {
      scrollToBottom();
    }
  }, [pending.length]);

  // =======================================
  // RENDER
  // =======================================

  return (
    <div className="
      relative min-h-0 flex-1
    ">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        role="region"
        aria-label="Message history"
        className="
          absolute inset-0
          overflow-y-auto
          overscroll-contain
        "
      >
        <div className="
          flex min-h-full flex-col
          justify-end py-5
        ">
          {/* LOAD OLDER MESSAGES */}

          {hasMore && (
            <div className="
              flex justify-center py-4
            ">
              <button
                type="button"
                disabled={loadingOlder}
                onClick={loadOlder}
                className="
                  flex items-center gap-2
                  text-xs text-muted
                  transition-colors
                  hover:text-foreground
                  disabled:opacity-50
                "
              >
                {loadingOlder && (
                  <LoaderCircle
                    size={14}
                    className="animate-spin"
                  />
                )}

                {loadingOlder
                  ? "Loading messages..."
                  : "Load older messages"}
              </button>
            </div>
          )}

          {/* CHANNEL WELCOME MESSAGE */}

          {!hasMore && (
            <section className="
              px-5 pb-5 pt-8
            ">
              <div className="
                flex size-16 items-center
                justify-center rounded-2xl
                border border-border
                bg-surface
              ">
                <Hash
                  size={32}
                  className="text-muted"
                />
              </div>

              <h3 className="
                mt-4 text-xl font-semibold
                sm:text-2xl
              ">
                Welcome to #{channel.name}
              </h3>

              <p className="
                mt-2 text-sm text-muted
              ">
                This is the beginning of
                {" "}
                #{channel.name}.
              </p>

              {channel.description && (
                <p className="
                  mt-1 text-sm text-subtle
                ">
                  {channel.description}
                </p>
              )}
            </section>
          )}

          {/* CHANNEL MESSAGES */}

          {messages.map((message, index) => {
            const previous =
              messages[index - 1];

            const newDate =
              !previous ||
              dateKey(previous.createdAt) !==
                dateKey(message.createdAt);

            return (
              <div key={message.id}>
                {/* DATE SEPARATOR */}

                {newDate && (
                  <div className="
                    my-5 flex items-center
                    gap-3 px-5
                  ">
                    <div className="
                      h-px flex-1 bg-border
                    " />

                    <span className="
                      shrink-0 text-[11px]
                      font-medium text-subtle
                    ">
                      {dateLabel(
                        message.createdAt
                      )}
                    </span>

                    <div className="
                      h-px flex-1 bg-border
                    " />
                  </div>
                )}

                {/* MESSAGE ITEM */}

                <MessageItem
                  message={message}

                  grouped={shouldGroup(
                    message,
                    previous
                  )}

                  canSend={
                    channel.permissions.canSend
                  }

                  canReply={
                    channel.permissions.canReply
                  }

                  canReact={
                    channel.permissions.canReact
                  }

                  viewerId={viewer.id}

                  canModerate={viewer.role !== "member"}

                  onModeration={onModeration}

                  onTogglePin={onTogglePin}

                  onReply={onReply}

                  onEdit={onEdit}

                  onDelete={onDelete}

                  onReactionUpdate={
                    onReactionUpdate
                  }

                  onReactionError={
                    onReactionError
                  }
                />
              </div>
            );
          })}

          {/* OPTIMISTIC MESSAGES */}

          {pending.map((message) => (
            <div
              key={message.clientMessageId}
              className={`
                mt-4 flex gap-3 px-5
                ${
                  message.status === "sending"
                    ? "opacity-50"
                    : ""
                }
              `}
            >
              {/* PLAYER AVATAR */}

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

              {/* PENDING MESSAGE CONTENT */}

              <div className="
                min-w-0 flex-1
              ">
                <div className="
                  flex flex-wrap items-center
                  gap-2
                ">
                  <span className="
                    text-sm font-semibold
                  ">
                    {viewer.displayName}
                  </span>

                  {message.status === "sending" ? (
                    <span className="
                      flex items-center gap-1
                      text-[10px] text-subtle
                    ">
                      <LoaderCircle
                        size={11}
                        className="animate-spin"
                      />

                      Sending...
                    </span>
                  ) : (
                    <span className="
                      text-[10px] text-red-400
                    ">
                      Failed to send
                    </span>
                  )}
                </div>

                <p className="
                  mt-1 whitespace-pre-wrap
                  [overflow-wrap:anywhere]
                  text-sm leading-relaxed
                ">
                  {message.content}
                </p>

                {/* FAILED MESSAGE ACTIONS */}

                {message.status === "failed" && (
                  <div className="
                    mt-2 flex items-center
                    gap-4
                  ">
                    <button
                      type="button"
                      onClick={() =>
                        onRetry(
                          message.clientMessageId
                        )
                      }
                      className="
                        flex items-center gap-1
                        text-xs text-primary
                        transition-colors
                        hover:text-primary-hover
                      "
                    >
                      <RotateCcw size={12} />

                      Retry
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onDiscard(
                          message.clientMessageId
                        )
                      }
                      className="
                        flex items-center gap-1
                        text-xs text-muted
                        transition-colors
                        hover:text-foreground
                      "
                    >
                      <X size={12} />

                      Discard
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* SCROLL ANCHOR */}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* JUMP TO LATEST */}

      {showJump && (
        <button
          type="button"
          onClick={() => {
            scrollToBottom("smooth");
            setShowJump(false);
          }}
          className="
            absolute bottom-4 right-5 z-20
            flex items-center gap-2
            rounded-full border border-border
            bg-background px-4 py-2
            text-xs font-medium
            shadow-lg transition-colors
            hover:border-primary/40
            hover:text-primary
          "
        >
          <ArrowDown size={15} />

          Jump to latest
        </button>
      )}
    </div>
  );
}

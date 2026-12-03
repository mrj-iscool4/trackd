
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

import type {
  CommunityChannel,
  CommunityMessage,
  CommunityViewer,
  ActiveCommunityMessage,
  PendingCommunityMessage,
} from "@/types/community";

interface MessageListProps {
  channel: CommunityChannel;

  viewer: CommunityViewer;

  messages: CommunityMessage[];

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
}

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
    new Date(previous.createdAt).getTime()
    < 5 * 60 * 1000
  );
}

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

  function scrollToBottom(
    behavior: ScrollBehavior = "auto"
  ) {
    bottomRef.current?.scrollIntoView({
      behavior,
      block: "end",
    });

    stickToBottom.current = true;

    setShowJump(false);
  }

  useLayoutEffect(() => {
    scrollToBottom();
  }, []);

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
  }, [
    messages,
    pending,
  ]);

  async function loadOlder() {
    const container = containerRef.current;

    if (
      !container ||
      loadingOlder ||
      olderLock.current ||
      !hasMore
    ) return;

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

  useEffect(() => {
    if (pending.length > 0) {
      scrollToBottom();
    }
  }, [pending.length]);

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

          {messages.map((message, index) => {
            const previous =
              messages[index - 1];

            const newDate =
              !previous ||
              dateKey(previous.createdAt) !==
              dateKey(message.createdAt);

            return (
              <div key={message.id}>
                {newDate && (
                  <div className="
                    my-5 flex items-center
                    gap-3 px-5
                  ">
                    <div className="
                      h-px flex-1 bg-border
                    " />

                    <span className="
                      text-[11px] font-medium
                      text-subtle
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

                  onReply={onReply}

                  onEdit={onEdit}

                  onDelete={onDelete}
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
              <div className="
                flex size-10 shrink-0
                items-center justify-center
                overflow-hidden rounded-full
                bg-surface text-primary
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
                  flex items-center gap-2
                ">
                  <span className="
                    text-sm font-semibold
                  ">
                    {viewer.displayName}
                  </span>

                  <span className="
                    text-[10px] text-subtle
                  ">
                    {message.status === "sending"
                      ? "Sending..."
                      : "Failed to send"}
                  </span>
                </div>

                <p className="
                  mt-1 whitespace-pre-wrap
                  [overflow-wrap:anywhere]
                  text-sm
                ">
                  {message.content}
                </p>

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

          <div ref={bottomRef} />
        </div>
      </div>

      {showJump && (
        <button
          type="button"
          onClick={() =>
            scrollToBottom("smooth")
          }
          className="
            absolute bottom-4 right-5 z-20
            flex items-center gap-2
            rounded-full border border-border
            bg-background px-4 py-2
            text-xs font-medium shadow-lg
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

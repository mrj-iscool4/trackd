
"use client";

import {
  useRef,
  useState,
} from "react";

import { setReaction } from
  "@/app/community/reactions";

import ReactionPicker from
  "./ReactionPicker";

import type {
  MessageReaction,
  CommunityMessage,
} from "@/types/community";

interface MessageReactionsProps {
  messageId: string;
  reactions: MessageReaction[];
  canReact: boolean;

  onUpdate: (
    message: CommunityMessage
  ) => void;

  onError: (error: string) => void;
}

function optimisticUpdate(
  reactions: MessageReaction[],
  emoji: string,
  reacted: boolean
): MessageReaction[] {
  const existing = reactions.find(
    (item) => item.emoji === emoji
  );

  if (!existing) {
    return reacted
      ? [
          ...reactions,
          {
            emoji,
            count: 1,
            reacted: true,
          },
        ]
      : reactions;
  }

  if (existing.reacted === reacted) {
    return reactions;
  }

  return reactions
    .map((item) =>
      item.emoji === emoji
        ? {
            ...item,
            reacted,
            count:
              item.count + (reacted ? 1 : -1),
          }
        : item
    )
    .filter((item) => item.count > 0);
}

export default function MessageReactions({
  messageId,
  reactions,
  canReact,
  onUpdate,
  onError,
}: MessageReactionsProps) {
  const lock = useRef(false);

  const [busy, setBusy] = useState(false);

  const [optimistic, setOptimistic] =
    useState<{
      emoji: string;
      reacted: boolean;
    } | null>(null);

  const displayed = optimistic
    ? optimisticUpdate(
        reactions,
        optimistic.emoji,
        optimistic.reacted
      )
    : reactions;

  async function toggle(emoji: string) {
    if (!canReact || lock.current) return;

    lock.current = true;
    setBusy(true);

    const reacted = !reactions.some(
      (reaction) =>
        reaction.emoji === emoji &&
        reaction.reacted
    );

    setOptimistic({
      emoji,
      reacted,
    });

    try {
      const result = await setReaction({
        messageId,
        emoji,
        reacted,
      });

      if (!result.success) {
        onError(result.error);
        return;
      }

      onUpdate(result.message);

    } catch {
      onError(
        "Unable to update reaction. Please retry."
      );

    } finally {
      setOptimistic(null);
      setBusy(false);
      lock.current = false;
    }
  }

  if (
    displayed.length === 0 &&
    !canReact
  ) {
    return null;
  }

  return (
    <div className="
      mt-2 flex flex-wrap items-center gap-1.5
    ">
      {displayed.map((reaction) => (
        <button
          key={reaction.emoji}
          type="button"
          disabled={!canReact || busy}
          aria-pressed={reaction.reacted}
          aria-label={
            `${reaction.emoji}, ${reaction.count} reactions`
          }
          onClick={() =>
            void toggle(reaction.emoji)
          }
          className={`
            inline-flex h-8 items-center
            gap-1.5 rounded-md border
            px-2.5 text-xs font-medium
            transition-colors
            disabled:cursor-default
            ${
              reaction.reacted
                ? "border-primary/40 bg-primary/10 text-primary"
                : "border-border bg-surface text-muted hover:border-subtle"
            }
          `}
        >
          <span className="text-sm">
            {reaction.emoji}
          </span>

          <span className="tabular-nums">
            {reaction.count}
          </span>
        </button>
      ))}

      {canReact && (
        <ReactionPicker
          disabled={busy}
          onSelect={(emoji) =>
            void toggle(emoji)
          }
        />
      )}
    </div>
  );
}

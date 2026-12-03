
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Send,
  Smile,
  X,
  Reply,
  LockKeyhole,
  Timer,
  LoaderCircle,
} from "lucide-react";

import type {
  CommunityChannel,
  ActiveCommunityMessage,
} from "@/types/community";

const MAX_LENGTH = 2000;

const EMOJIS = [
  "😀", "😂", "😭", "😍",
  "🔥", "💚", "🎉", "👍",
  "👎", "👀", "💀", "🤔",
  "🎵", "🎶", "🎧", "🎸",
  "🎤", "🏆", "💯", "👏",
  "❤️", "🙌", "✨", "😎",
  "🤣", "😅", "😮", "😴",
  "🤝", "🫡", "🚀", "🤩",
];

interface MessageComposerProps {
  channel: CommunityChannel;

  replyingTo:
    ActiveCommunityMessage | null;

  sending: boolean;

  slowModeUntil: number;

  onCancelReply: () => void;

  onSend: (
    content: string,
    replyToId: string | null
  ) => Promise<boolean>;
}

export default function MessageComposer({
  channel,
  replyingTo,
  sending,
  slowModeUntil,
  onCancelReply,
  onSend,
}: MessageComposerProps) {
  const [content, setContent] =
    useState("");

  const [emojiOpen, setEmojiOpen] =
    useState(false);

  const [remaining, setRemaining] =
    useState(0);

  const textareaRef =
    useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    function update() {
      setRemaining(
        Math.max(
          0,
          Math.ceil(
            (slowModeUntil - Date.now()) /
            1000
          )
        )
      );
    }

    update();

    const timer = setInterval(
      update,
      250
    );

    return () => clearInterval(timer);
  }, [slowModeUntil]);

  useEffect(() => {
    const textarea = textareaRef.current;

    if (!textarea) return;

    textarea.style.height = "auto";

    textarea.style.height =
      `${Math.min(
        textarea.scrollHeight,
        160
      )}px`;
  }, [content]);

  useEffect(() => {
    if (replyingTo) {
      textareaRef.current?.focus();
    }
  }, [replyingTo]);

  const canSend =
    channel.permissions.canSend;

  const canSubmit =
    canSend &&
    !sending &&
    remaining === 0 &&
    content.trim().length > 0 &&
    content.length <= MAX_LENGTH;

  async function submit() {
    if (!canSubmit) return;

    const text = content.trim();

    setContent("");
    setEmojiOpen(false);

    const replyToId =
      replyingTo?.id ?? null;

    onCancelReply();

    await onSend(
      text,
      replyToId
    );

    textareaRef.current?.focus();
  }

  function insertEmoji(emoji: string) {
    const textarea = textareaRef.current;

    const start =
      textarea?.selectionStart ??
      content.length;

    const end =
      textarea?.selectionEnd ??
      content.length;

    const updated =
      content.slice(0, start) +
      emoji +
      content.slice(end);

    if (updated.length > MAX_LENGTH) {
      return;
    }

    setContent(updated);
    setEmojiOpen(false);

    requestAnimationFrame(() => {
      textarea?.focus();

      textarea?.setSelectionRange(
        start + emoji.length,
        start + emoji.length
      );
    });
  }

  if (!canSend) {
    return (
      <div className="
        shrink-0 px-4 pb-5 pt-3
        sm:px-5
      ">
        <div className="
          flex items-center gap-3
          rounded-xl border border-border
          bg-background p-4
          text-sm text-muted
        ">
          <LockKeyhole
            size={18}
            className="shrink-0"
          />

          {channel.permissions.timedOut
            ? "You are currently timed out."
            : "You do not have permission to send messages in this channel."}
        </div>
      </div>
    );
  }

  return (
    <div className="
      relative shrink-0 px-4
      pb-4 pt-3 sm:px-5
    ">
      {/* REPLY BAR */}

      {replyingTo && (
        <div className="
          flex items-center gap-2
          rounded-t-xl border
          border-b-0 border-border
          bg-surface px-4 py-3
          text-xs
        ">
          <Reply
            size={15}
            className="text-primary"
          />

          <div className="
            min-w-0 flex-1 text-muted
          ">
            Replying to{" "}

            <span className="
              font-semibold text-foreground
            ">
              {replyingTo.author.displayName}
            </span>

            <p className="
              mt-1 truncate text-subtle
            ">
              {replyingTo.content}
            </p>
          </div>

          <button
            type="button"
            aria-label="Cancel reply"
            onClick={onCancelReply}
            className="
              rounded-md p-1.5 text-muted
              hover:bg-surface-hover
              hover:text-foreground
            "
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* INPUT */}

      <div
        className={`
          flex items-end gap-2
          border border-border
          bg-background px-3 py-3
          transition-colors
          focus-within:border-primary/40
          ${
            replyingTo
              ? "rounded-b-xl"
              : "rounded-xl"
          }
        `}
      >
        <textarea
          ref={textareaRef}

          value={content}

          rows={1}

          maxLength={MAX_LENGTH}

          placeholder={
            `Message #${channel.name}`
          }

          aria-label={
            `Message ${channel.name}`
          }

          onChange={(event) =>
            setContent(event.target.value)
          }

          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();

              void submit();
            }

            if (event.key === "Escape") {
              setEmojiOpen(false);
              onCancelReply();
            }
          }}

          className="
            min-h-8 min-w-0 flex-1
            resize-none bg-transparent
            py-1 text-sm leading-6
            text-foreground outline-none
            placeholder:text-subtle
          "
        />

        <div className="
          relative shrink-0
        ">
          <button
            type="button"

            aria-label="Choose emoji"

            aria-expanded={emojiOpen}

            onClick={() =>
              setEmojiOpen((current) =>
                !current
              )
            }

            className="
              flex size-9 items-center
              justify-center rounded-lg
              text-muted hover:bg-surface-hover
              hover:text-primary
            "
          >
            <Smile size={21} />
          </button>

          {emojiOpen && (
            <div className="
              absolute bottom-12 right-0
              z-40 w-60 rounded-xl
              border border-border
              bg-background p-3 shadow-xl
            ">
              <div className="
                mb-3 flex items-center
                justify-between
              ">
                <h4 className="
                  text-xs font-semibold
                ">
                  Quick emojis
                </h4>

                <button
                  type="button"
                  aria-label="Close emoji picker"
                  onClick={() =>
                    setEmojiOpen(false)
                  }
                  className="text-muted"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="
                grid grid-cols-6 gap-1
              ">
                {EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() =>
                      insertEmoji(emoji)
                    }
                    className="
                      flex size-8 items-center
                      justify-center rounded-md
                      text-lg
                      hover:bg-surface-hover
                    "
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          aria-label="Send message"
          disabled={!canSubmit}
          onClick={submit}
          className="
            flex size-9 shrink-0
            items-center justify-center
            rounded-lg bg-primary
            text-background
            transition-colors
            hover:bg-primary-hover
            disabled:bg-surface
            disabled:text-subtle
          "
        >
          {sending ? (
            <LoaderCircle
              size={17}
              className="animate-spin"
            />
          ) : (
            <Send size={17} />
          )}
        </button>
      </div>

      {/* COMPOSER FOOTER */}

      <div className="
        mt-2 flex items-center
        justify-between gap-3
        text-[10px] text-subtle
      ">
        <div className="min-w-0">
          {remaining > 0 ? (
            <span className="
              flex items-center gap-1.5
              text-amber-400
            ">
              <Timer size={12} />

              Slow mode: {remaining}s
            </span>
          ) : (
            <span className="
              hidden sm:inline
            ">
              Enter to send · Shift + Enter
              for a new line
            </span>
          )}
        </div>

        <span className={
          content.length >= 1800
            ? "text-amber-400"
            : ""
        }>
          {content.length}/{MAX_LENGTH}
        </span>
      </div>
    </div>
  );
}

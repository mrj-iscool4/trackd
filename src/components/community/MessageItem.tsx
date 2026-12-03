
"use client";

import { useEffect, useState } from "react";

import {
  BadgeCheck,
  Reply,
  Pencil,
  Trash2,
  Pin,
  Check,
  X,
  MessageSquareOff,
  Flag,
  UserRoundX,
} from "lucide-react";

import type {
  CommunityMessage,
  ActiveCommunityMessage,
  CommunityRole,
} from "@/types/community";
import type { RoomMessage } from "@/types/community-room";
import type { ModerationTarget } from "./CommunityModeration";

import MessageReactions from "./MessageReactions";
import CommunityRichText from "./CommunityRichText";

const ROLE_STYLES: Record<
  CommunityRole,
  {
    label: string;
    color: string;
  }
> = {
  owner: {
    label: "Owner",
    color: "#24E263",
  },

  administrator: {
    label: "Admin",
    color: "#F59E0B",
  },

  developer: {
    label: "Developer",
    color: "#38BDF8",
  },

  moderator: {
    label: "Moderator",
    color: "#A78BFA",
  },

  member: {
    label: "Member",
    color: "",
  },
};

interface MessageItemProps {
  message: RoomMessage;

  grouped: boolean;

  canSend: boolean;

  canReply: boolean;

  canReact: boolean;

onReactionUpdate: (
  message: CommunityMessage
) => void;

onReactionError: (
  error: string
) => void;

  onReply: (
    message: ActiveCommunityMessage
  ) => void;

  onEdit: (
    id: string,
    content: string
  ) => Promise<boolean>;

  onDelete: (id: string) => void;
  viewerId: string;
  canModerate: boolean;
  onModeration: (target: ModerationTarget) => void;
  onTogglePin: (message: CommunityMessage) => void;
}

export default function MessageItem({
  message,
  grouped,
  canSend,
  canReply,
  canReact,
onReactionUpdate,
onReactionError,
  onReply,
  onEdit,
  onDelete,
  viewerId,
  canModerate,
  onModeration,
  onTogglePin,
}: MessageItemProps) {
  const [editing, setEditing] =
    useState(false);

  const [draft, setDraft] =
    useState(message.content ?? "");

  const [saving, setSaving] =
    useState(false);

  const [confirmDelete, setConfirmDelete] =
    useState(false);

  const [now, setNow] = useState(0);

  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const timer = window.setInterval(update, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  if (message.deleted) {
    return (
      <div className="
        flex items-center gap-2
        px-5 py-1.5 pl-[76px]
        text-xs italic text-subtle
      ">
        <MessageSquareOff size={13} />

        Message deleted
      </div>
    );
  }

  const author = message.author;

  const role = ROLE_STYLES[author.role];

  const isStaff =
    author.role !== "member";

  const canEdit =
    message.isOwnMessage &&
    canSend &&
    now -
      new Date(message.createdAt).getTime()
      < 30 * 60 * 1000;

  const time = new Date(
    message.createdAt
  ).toLocaleTimeString(
    "en-GB",
    {
      hour: "2-digit",
      minute: "2-digit",
    }
  );

  async function saveEdit() {
    if (
      saving ||
      !draft.trim()
    ) return;

    setSaving(true);

    try {
      const success = await onEdit(
        message.id,
        draft
      );

      if (success) {
        setEditing(false);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <article
      className={`
        group relative flex gap-3
        px-4 hover:bg-surface/50
        sm:px-5
        ${
          grouped
            ? "py-0.5"
            : "mt-4 py-1"
        }
      `}
    >
      {/* AVATAR / GROUPED TIMESTAMP */}

      <div className="
        w-10 shrink-0
      ">
        {!grouped ? (
          <div className="
            flex size-10 items-center
            justify-center overflow-hidden
            rounded-full bg-surface
            text-sm font-semibold
            text-primary
          ">
            {author.avatarUrl ? (
              <img
                src={author.avatarUrl}
                alt=""
                className="
                  size-full object-cover
                "
              />
            ) : (
              author.displayName
                .charAt(0)
                .toUpperCase()
            )}
          </div>
        ) : (
          <span className="
            hidden pt-1 text-center
            text-[10px] text-subtle
            group-hover:block
            group-focus-within:block
          ">
            {time}
          </span>
        )}
      </div>

      <div className="
        min-w-0 flex-1
      ">
        {/* REPLY PREVIEW */}

        {message.replyTo && (
          <div className="
            mb-1.5 flex min-w-0
            items-center gap-2
            text-xs text-muted
          ">
            <Reply
              size={13}
              className="shrink-0"
            />

            {message.replyTo.unavailable ? (
              <span className="italic">
                Original message unavailable
              </span>
            ) : (
              <>
                <span className="
                  shrink-0 font-medium
                  text-foreground
                ">
                  {message.replyTo.authorName}
                </span>

                <span className="truncate">
                  {message.replyTo.content}
                </span>
              </>
            )}
          </div>
        )}

        {/* AUTHOR INFORMATION */}

        {!grouped && (
          <div className="
            mb-1 flex flex-wrap
            items-center gap-x-2 gap-y-1
          ">
            <span
              className="text-sm font-semibold"
              style={{
                color:
                  role.color || undefined,
              }}
            >
              {author.displayName}
            </span>

            {author.verified && (
              <BadgeCheck
                size={15}
                className="text-primary"
              />
            )}

            {isStaff && (
              <span
                className="
                  rounded px-1.5 py-0.5
                  text-[9px] font-bold
                  uppercase tracking-wide
                "
                style={{
                  color: role.color,

                  backgroundColor:
                    `${role.color}18`,
                }}
              >
                {role.label}
              </span>
            )}

            {author.title && (
              <span
                className="
                  text-[10px] font-medium
                "
                style={{
                  color:
                    author.title.color ??
                    undefined,
                }}
              >
                {author.title.name}
              </span>
            )}

            <span
              title={new Date(
                message.createdAt
              ).toLocaleString("en-GB")}
              className="
                text-[11px] text-subtle
              "
            >
              {time}
            </span>
          </div>
        )}

        {/* PINNED INDICATOR */}

        {message.pinned && (
          <div className="
            mb-1 flex items-center
            gap-1 text-[11px] text-primary
          ">
            <Pin size={11} />
            Pinned message
          </div>
        )}

        {/* MESSAGE CONTENT */}

        {editing ? (
          <div className="
            mt-2 rounded-lg
            border border-border
            bg-background p-3
          ">
            <textarea
              value={draft}
              maxLength={2000}
              rows={3}
              autoFocus
              onChange={(event) =>
                setDraft(event.target.value)
              }
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setEditing(false);
                }

                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault();

                  void saveEdit();
                }
              }}
              className="
                w-full resize-y bg-transparent
                text-sm outline-none
              "
            />

            <div className="
              mt-2 flex items-center
              justify-end gap-3
            ">
              <button
                type="button"
                onClick={() =>
                  setEditing(false)
                }
                className="
                  flex items-center gap-1.5
                  text-xs text-muted
                  hover:text-foreground
                "
              >
                <X size={14} />
                Cancel
              </button>

              <button
                type="button"
                disabled={
                  saving || !draft.trim()
                }
                onClick={saveEdit}
                className="
                  flex items-center gap-1.5
                  rounded-md bg-primary
                  px-3 py-1.5 text-xs
                  font-medium text-background
                  disabled:opacity-50
                "
              >
                <Check size={14} />

                {saving
                  ? "Saving..."
                  : "Save changes"}
              </button>
            </div>
          </div>
        ) : (
          <div className="text-foreground">
            <CommunityRichText
              content={message.content}
              mentions={message.mentions}
              viewerId={viewerId}
            />

            {message.editedAt && (
              <span className="
                ml-1.5 text-[10px]
                text-subtle
              ">
                (edited)
              </span>
            )}
          </div>
        )}

        {/* EXISTING REACTIONS */}

<MessageReactions
  messageId={message.id}
  reactions={message.reactions}
  canReact={canReact}
  onUpdate={onReactionUpdate}
  onError={onReactionError}
/>

        {/* DELETE CONFIRMATION */}

        {confirmDelete && (
          <div className="
            mt-3 flex flex-wrap items-center
            gap-3 rounded-lg border
            border-red-500/20
            bg-red-500/5 p-3
          ">
            <p className="
              flex-1 text-xs text-red-400
            ">
              Permanently remove this message?
            </p>

            <button
              type="button"
              onClick={() =>
                setConfirmDelete(false)
              }
              className="
                text-xs text-muted
              "
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => {
                setConfirmDelete(false);

                onDelete(message.id);
              }}
              className="
                rounded-md bg-red-500
                px-3 py-1.5 text-xs
                font-medium text-white
              "
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {/* MESSAGE ACTIONS */}

      {!editing && (
        <div className="
          absolute -top-3 right-4 z-10
          flex items-center gap-0.5
          rounded-lg border border-border
          bg-background p-1 shadow-lg
          opacity-100 transition-opacity
          sm:opacity-0
          sm:group-hover:opacity-100
          sm:group-focus-within:opacity-100
        ">
          {canReply && (
            <button
              type="button"
              title="Reply"
              aria-label="Reply to message"
              onClick={() => onReply(message)}
              className="
                rounded-md p-2 text-muted
                hover:bg-surface-hover
                hover:text-foreground
              "
            >
              <Reply size={15} />
            </button>
          )}

          {!message.isOwnMessage && message.author.id !== viewerId && (
            <>
              <button
                type="button"
                title="Report message"
                aria-label="Report message"
                onClick={() => onModeration({ type: "report", messageId: message.id })}
                className="rounded-md p-2 text-muted hover:bg-surface-hover hover:text-foreground"
              >
                <Flag size={14} />
              </button>
              {message.author.id && (
                <button
                  type="button"
                  title={`Block @${message.author.username ?? message.author.displayName}`}
                  aria-label="Block this player"
                  onClick={() => onModeration({ type: "block", userId: message.author.id!, username: message.author.username ?? message.author.displayName })}
                  className="rounded-md p-2 text-muted hover:bg-red-500/10 hover:text-red-400"
                >
                  <UserRoundX size={14} />
                </button>
              )}
            </>
          )}

          {canModerate && (
            <button
              type="button"
              title={message.pinned ? "Unpin message" : "Pin message"}
              aria-label={message.pinned ? "Unpin message" : "Pin message"}
              onClick={() => onTogglePin(message)}
              className={`rounded-md p-2 hover:bg-surface-hover ${message.pinned ? "text-primary" : "text-muted hover:text-foreground"}`}
            >
              <Pin size={14} />
            </button>
          )}

          {canEdit && (
            <button
              type="button"
              title="Edit message"
              aria-label="Edit message"
              onClick={() => {
                setDraft(message.content);
                setEditing(true);
              }}
              className="
                rounded-md p-2 text-muted
                hover:bg-surface-hover
                hover:text-foreground
              "
            >
              <Pencil size={14} />
            </button>
          )}

          {message.isOwnMessage && (
            <button
              type="button"
              title="Delete message"
              aria-label="Delete message"
              onClick={() =>
                setConfirmDelete(true)
              }
              className="
                rounded-md p-2 text-muted
                hover:bg-red-500/10
                hover:text-red-400
              "
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      )}
    </article>
  );
}

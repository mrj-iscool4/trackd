
"use client";

import { useState } from "react";

import {
  BadgeCheck,
  Reply,
  Pencil,
  Trash2,
  Pin,
  Check,
  X,
  MessageSquareOff,
} from "lucide-react";

import type {
  CommunityMessage,
  ActiveCommunityMessage,
  CommunityRole,
} from "@/types/community";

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
  message: CommunityMessage;

  grouped: boolean;

  canSend: boolean;

  canReply: boolean;

  onReply: (
    message: ActiveCommunityMessage
  ) => void;

  onEdit: (
    id: string,
    content: string
  ) => Promise<boolean>;

  onDelete: (id: string) => void;
}

export default function MessageItem({
  message,
  grouped,
  canSend,
  canReply,
  onReply,
  onEdit,
  onDelete,
}: MessageItemProps) {
  const [editing, setEditing] =
    useState(false);

  const [draft, setDraft] =
    useState(message.content ?? "");

  const [saving, setSaving] =
    useState(false);

  const [confirmDelete, setConfirmDelete] =
    useState(false);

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
    Date.now() -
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
          <p className="
            whitespace-pre-wrap
            [overflow-wrap:anywhere]
            text-[14px] leading-relaxed
            text-foreground
          ">
            {message.content}

            {message.editedAt && (
              <span className="
                ml-1.5 text-[10px]
                text-subtle
              ">
                (edited)
              </span>
            )}
          </p>
        )}

        {/* EXISTING REACTIONS */}

        {message.reactions.length > 0 && (
          <div className="
            mt-2 flex flex-wrap gap-1.5
          ">
            {message.reactions.map(
              (reaction) => (
                <span
                  key={reaction.emoji}
                  className={`
                    inline-flex items-center
                    gap-1.5 rounded-md border
                    px-2 py-1 text-xs
                    ${
                      reaction.reacted
                        ? "border-primary/30 bg-primary/10 text-primary"
                        : "border-border bg-surface text-muted"
                    }
                  `}
                >
                  {reaction.emoji}

                  {reaction.count}
                </span>
              )
            )}
          </div>
        )}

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

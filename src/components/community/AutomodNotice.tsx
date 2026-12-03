
"use client";

import {
  ShieldAlert,
  ShieldX,
  X,
} from "lucide-react";

import Link from "next/link";

import type {
  CommunityFailure,
} from "@/types/community";

interface AutoModNoticeProps {
  failure: CommunityFailure;
  onDismiss: () => void;
}

export default function AutoModNotice({
  failure,
  onDismiss,
}: AutoModNoticeProps) {
  const banned =
    failure.code === "automod_banned";

  const Icon = banned ? ShieldX : ShieldAlert;

  const reason =
    failure.rule === "mention_spam"
      ? "Excessive player mentions"
      : failure.rule === "mass_mention"
        ? "Unauthorised mass mention"
        : "Prohibited language";

  return (
    <div
      role="alert"
      className="
        shrink-0 border-b border-red-500/20
        bg-red-500/5 px-5 py-4
      "
    >
      <div className="flex items-start gap-3">
        <div className="
          flex size-9 shrink-0 items-center
          justify-center rounded-lg
          bg-red-500/10 text-red-400
        ">
          <Icon size={19} />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="
            text-sm font-semibold text-red-400
          ">
            {banned
              ? "Community access restricted"
              : "Message blocked by AutoMod"}
          </h3>

          <p className="
            mt-1 text-xs leading-relaxed
            text-muted
          ">
            {failure.error}
          </p>

          <p className="mt-2 text-xs text-muted">
            Reason: {reason}
          </p>

          <Link
            href="/contact"
            className="
              mt-3 inline-block text-xs
              font-medium text-primary
              hover:underline
            "
          >
            Contact support
          </Link>
        </div>

        {!banned && (
          <button
            type="button"
            aria-label="Dismiss moderation warning"
            onClick={onDismiss}
            className="
              rounded-md p-1.5 text-muted
              hover:text-foreground
            "
          >
            <X size={15} />
          </button>
        )}
      </div>
    </div>
  );
}

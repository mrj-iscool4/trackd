
"use client";

import {
  useEffect,
  useState,
  useTransition,
} from "react";

import { useRouter } from "next/navigation";

import Link from "next/link";

import {
  ShieldX,
  ShieldAlert,
  Clock,
  ArrowLeft,
  Mail,
  Copy,
  Check,
  RefreshCw,
  Bot,
} from "lucide-react";

import type {
  CommunityRestriction,
} from "@/lib/community/restrictions";

// =========================================
// TYPES
// =========================================

interface CommunityRestrictedProps {
  restriction: CommunityRestriction;
}

// =========================================
// TIME UTILITIES
// =========================================

function formatRemaining(
  seconds: number
): string {
  if (seconds <= 0) {
    return "Restriction period ended";
  }

  const days =
    Math.floor(seconds / 86400);

  const hours =
    Math.floor((seconds % 86400) / 3600);

  const minutes =
    Math.floor((seconds % 3600) / 60);

  const remainingSeconds =
    seconds % 60;

  return [
    days > 0 ? `${days}d` : null,
    `${hours}h`,
    `${minutes}m`,
    `${remainingSeconds}s`,
  ].filter(Boolean).join(" ");
}

function formatDate(
  date: string
): string {
  return new Date(date).toLocaleString(
    "en-GB",
    {
      timeZone: "Europe/London",
      dateStyle: "medium",
      timeStyle: "short",
    }
  );
}

// =========================================
// COMPONENT
// =========================================

export default function CommunityRestricted({
  restriction,
}: CommunityRestrictedProps) {
  const router = useRouter();

  const [remaining, setRemaining] =
    useState<number | null>(null);

  const [copied, setCopied] =
    useState(false);

  const [copyError, setCopyError] =
    useState(false);

  const [checking, startTransition] =
    useTransition();

  const isBan =
    restriction.type === "ban";

  const Icon =
    isBan ? ShieldX : ShieldAlert;

  // =======================================
  // RESTRICTION COUNTDOWN
  // =======================================

  useEffect(() => {
    if (!restriction.expiresAt) {
      return;
    }

    const expiry = new Date(
      restriction.expiresAt
    ).getTime();

    if (!Number.isFinite(expiry)) {
      return;
    }

    function update() {
      setRemaining(
        Math.max(
          0,
          Math.ceil(
            (expiry - Date.now()) / 1000
          )
        )
      );
    }

    update();

    const timer = setInterval(
      update,
      1000
    );

    return () => clearInterval(timer);
  }, [restriction.expiresAt]);

  // =======================================
  // COPY REFERENCE RESET
  // =======================================

  useEffect(() => {
    if (!copied) return;

    const timer = setTimeout(() => {
      setCopied(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, [copied]);

  // =======================================
  // COPY RESTRICTION REFERENCE
  // =======================================

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(
        restriction.id
      );

      setCopied(true);

      setCopyError(false);
    } catch {
      setCopied(false);

      setCopyError(true);
    }
  }

  // =======================================
  // CHECK ACCESS
  // =======================================

  function checkAccess() {
    startTransition(() => {
      router.refresh();
    });
  }

  // =======================================
  // RENDER
  // =======================================

  return (
    <section className="
      flex min-h-[75vh] flex-1
      items-center justify-center
      px-5 py-12
    ">
      <div className="
        w-full max-w-lg rounded-2xl
        border border-border bg-surface
        p-6 sm:p-8
      ">
        {/* RESTRICTION ICON */}

        <div className="
          mx-auto flex size-16 items-center
          justify-center rounded-2xl
          border border-red-500/20
          bg-red-500/10 text-red-400
        ">
          <Icon size={30} />
        </div>

        {/* HEADER */}

        <h1 className="
          mt-5 text-center text-2xl
          font-semibold tracking-tight
        ">
          {isBan
            ? "Community access restricted"
            : "Communication restricted"}
        </h1>

        <p className="
          mt-3 text-center text-sm
          leading-relaxed text-muted
        ">
          {isBan
            ? "Your access to Trackd Community has been restricted."
            : "Your ability to communicate within Trackd Community has been temporarily restricted."}
        </p>

        {/* RESTRICTION INFORMATION */}

        <div className="
          mt-7 space-y-5 rounded-xl
          border border-border
          bg-background p-5
        ">
          {/* RESTRICTION TYPE */}

          <div>
            <p className="
              text-[11px] font-medium uppercase
              tracking-wider text-subtle
            ">
              Restriction
            </p>

            <div className="
              mt-2 inline-flex items-center
              gap-2 rounded-md
              border border-red-500/20
              bg-red-500/10 px-2.5 py-1.5
              text-xs font-semibold
              text-red-400
            ">
              <Icon size={13} />

              {isBan
                ? "Community ban"
                : "Communication timeout"}
            </div>
          </div>

          {/* MODERATION REASON */}

          <div>
            <p className="
              text-[11px] font-medium uppercase
              tracking-wider text-subtle
            ">
              Reason
            </p>

            <p className="
              mt-1.5 whitespace-pre-wrap
              [overflow-wrap:anywhere]
              text-sm leading-relaxed
            ">
              {restriction.reason}
            </p>
          </div>

          {/* ISSUED BY */}

          <div>
            <p className="
              text-[11px] font-medium uppercase
              tracking-wider text-subtle
            ">
              Issued by
            </p>

            <div className="
              mt-1.5 flex items-center gap-2
            ">
              {restriction.automated && (
                <Bot
                  size={16}
                  className="text-primary"
                />
              )}

              <p className="text-sm">
                {restriction.automated
                  ? "Trackd AutoMod"
                  : "Trackd Moderation Team"}
              </p>
            </div>
          </div>

          {/* ISSUED DATE */}

          <div>
            <p className="
              text-[11px] font-medium uppercase
              tracking-wider text-subtle
            ">
              Issued on
            </p>

            <p className="mt-1.5 text-sm">
              {formatDate(
                restriction.issuedAt
              )}
            </p>
          </div>

          {/* EXPIRATION DATE */}

          <div>
            <p className="
              text-[11px] font-medium uppercase
              tracking-wider text-subtle
            ">
              Expires
            </p>

            <p className="mt-1.5 text-sm">
              {restriction.expiresAt
                ? formatDate(
                    restriction.expiresAt
                  )
                : "Permanent"}
            </p>
          </div>

          {/* COUNTDOWN */}

          <div className="
            border-t border-border pt-5
          ">
            <div className="
              flex items-center gap-2
              text-xs text-muted
            ">
              <Clock size={14} />

              Time remaining
            </div>

            <p className="
              mt-2 text-2xl font-semibold
              tabular-nums text-red-400
            ">
              {!restriction.expiresAt
                ? "Permanent"
                : remaining === null
                  ? "Calculating..."
                  : formatRemaining(remaining)}
            </p>
          </div>

          {/* RESTRICTION REFERENCE */}

          <div className="
            border-t border-border pt-4
          ">
            <p className="
              text-[11px] font-medium uppercase
              tracking-wider text-subtle
            ">
              Restriction reference
            </p>

            <div className="
              mt-2 flex items-center
              gap-2 rounded-lg
              border border-border
              bg-surface px-3 py-2
            ">
              <code className="
                min-w-0 flex-1 break-all
                text-[11px] text-muted
              ">
                {restriction.id}
              </code>

              <button
                type="button"
                title={
                  copied
                    ? "Copied"
                    : "Copy reference"
                }
                aria-label="Copy restriction reference"
                onClick={copyReference}
                className="
                  rounded-md p-1.5
                  text-muted
                  transition-colors
                  hover:bg-surface-hover
                  hover:text-primary
                "
              >
                {copied ? (
                  <Check
                    size={15}
                    className="text-primary"
                  />
                ) : (
                  <Copy size={15} />
                )}
              </button>
            </div>

            {copyError && (
              <p className="
                mt-2 text-xs text-muted
              ">
                Unable to copy automatically.
                Select and copy the reference manually.
              </p>
            )}

            <span
              role="status"
              className="sr-only"
            >
              {copied ? "Reference copied" : ""}
            </span>
          </div>
        </div>

        {/* SUPPORT INFORMATION */}

        <div className="
          mt-5 space-y-2 text-xs
          leading-relaxed text-muted
        ">
          <p>
            This community restriction does not
            itself affect gameplay access.
          </p>

          <p>
            If you believe this restriction was
            issued incorrectly, contact support
            and provide your restriction reference.
          </p>
        </div>

        {/* CHECK ACCESS */}

        <button
          type="button"
          disabled={checking}
          onClick={checkAccess}
          className="
            mt-5 flex w-full items-center
            justify-center gap-2 rounded-lg
            border border-border px-4 py-3
            text-sm text-muted
            transition-colors
            hover:bg-surface-hover
            hover:text-foreground
            disabled:opacity-50
          "
        >
          <RefreshCw
            size={15}
            className={
              checking ? "animate-spin" : ""
            }
          />

          {checking
            ? "Checking access..."
            : "Check community access"}
        </button>

        {/* NAVIGATION */}

        <div className="
          mt-3 grid gap-3 sm:grid-cols-2
        ">
          <Link
            href="/"
            className="
              flex items-center
              justify-center gap-2
              rounded-lg border border-border
              px-4 py-3 text-sm
              transition-colors
              hover:bg-surface-hover
            "
          >
            <ArrowLeft size={16} />

            Return home
          </Link>

          <Link
            href="/contact"
            className="
              flex items-center
              justify-center gap-2
              rounded-lg bg-primary
              px-4 py-3 text-sm
              font-semibold text-background
              transition-colors
              hover:bg-primary-hover
            "
          >
            <Mail size={16} />

            Contact support
          </Link>
        </div>
      </div>
    </section>
  );
}

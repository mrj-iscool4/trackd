
import { Suspense } from "react";

import { connection } from "next/server";

import { redirect } from "next/navigation";

import type { Metadata } from "next";

import Link from "next/link";

import {
  MessagesSquare,
  ShieldAlert,
  LockKeyhole,
  ArrowLeft,
} from "lucide-react";

import { getCurrentUser } from "@/lib/auth";

import {
  getCommunityAccess,
  getCommunityChannels,
  getCommunityMessages,
} from "@/lib/community/server";

import {
  getCommunityRestriction,
} from "@/lib/community/restrictions";

import CommunityClient from
  "@/components/community/CommunityClient";

import CommunityRestricted from
  "@/components/community/CommunityRestricted";

import type {
  CommunityAccessReason,
  CommunityBootstrap,
} from "@/types/community";

// =========================================
// METADATA
// =========================================

export const metadata: Metadata = {
  title: "Community | Trackd",

  description:
    "Connect with the Trackd community, discuss music and share your daily challenge experiences.",

  robots: {
    index: false,
    follow: false,
  },
};

// =========================================
// ACCESS MESSAGES
// =========================================

const ACCESS_MESSAGES: Record<
  CommunityAccessReason,
  string
> = {
  authentication_required:
    "Sign in to access the community.",

  profile_unavailable:
    "Your player profile is unavailable.",

  setup_required:
    "Complete your profile before continuing.",

  legal_requirements_required:
    "Please complete your account requirements.",

  account_restricted:
    "Your account is currently restricted.",

  community_banned:
    "Your access to the community has been restricted.",

  maintenance:
    "Trackd is currently undergoing maintenance.",

  community_disabled:
    "The Trackd community is currently in private development.",

  community_maintenance:
    "The community is temporarily undergoing maintenance.",

  service_unavailable:
    "The community is temporarily unavailable.",
};

// =========================================
// COMMUNITY UNAVAILABLE
// =========================================

function CommunityUnavailable({
  reason,
}: {
  reason: CommunityAccessReason;
}) {
  const restricted =
    reason === "account_restricted" ||
    reason === "community_banned";

  const Icon = restricted
    ? ShieldAlert
    : LockKeyhole;

  return (
    <section className="
      flex min-h-[65vh] flex-1 items-center
      justify-center px-6 py-12
    ">
      <div className="
        w-full max-w-md rounded-xl
        border border-border
        bg-surface p-8 text-center
      ">
        {/* STATUS ICON */}

        <div className={`
          mx-auto flex size-16
          items-center justify-center
          rounded-xl border
          ${
            restricted
              ? "border-red-500/20 bg-red-500/10"
              : "border-border bg-background"
          }
        `}>
          <Icon
            size={28}
            className={
              restricted
                ? "text-red-400"
                : "text-muted"
            }
          />
        </div>

        {/* TITLE */}

        <h1 className="
          mt-5 text-xl font-semibold
        ">
          {restricted
            ? "Community access restricted"
            : reason === "community_disabled"
              ? "Community coming soon"
              : "Community unavailable"}
        </h1>

        {/* DESCRIPTION */}

        <p className="
          mt-3 text-sm leading-relaxed
          text-muted
        ">
          {ACCESS_MESSAGES[reason]}
        </p>

        {/* RETURN HOME */}

        <Link
          href="/"
          className="
            mt-6 inline-flex items-center
            justify-center gap-2 rounded-lg
            border border-border px-4 py-3
            text-sm text-muted
            transition-colors
            hover:bg-surface-hover
            hover:text-foreground
          "
        >
          <ArrowLeft size={16} />

          Return home
        </Link>

        {/* SUPPORT */}

        {restricted && (
          <Link
            href="/contact"
            className="
              mt-4 block text-xs
              text-primary hover:underline
            "
          >
            Contact support
          </Link>
        )}
      </div>
    </section>
  );
}

// =========================================
// COMMUNITY CONTENT
// =========================================

async function CommunityContent() {
  // Require request-time rendering.

  await connection();

  // =======================================
  // AUTHENTICATION
  // =======================================

  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  // =======================================
  // COMMUNITY ACCESS
  // =======================================

  const access = await getCommunityAccess();

  if (!access.allowed) {
    // =====================================
    // COMMUNITY BAN
    // =====================================

    if (
      access.reason === "community_banned"
    ) {
      const restriction =
        await getCommunityRestriction();

      if (
        restriction &&
        restriction.type === "ban"
      ) {
        return (
          <CommunityRestricted
            key={restriction.id}
            restriction={restriction}
          />
        );
      }
    }

    // =====================================
    // ACCOUNT ELIGIBILITY
    // =====================================

    if (
      access.reason ===
      "legal_requirements_required"
    ) {
      redirect("/account/eligibility");
    }

    // =====================================
    // ACCOUNT SETUP
    // =====================================

    if (access.reason === "setup_required") {
      redirect("/account/setup");
    }

    // =====================================
    // AUTHENTICATION REQUIRED
    // =====================================

    if (
      access.reason ===
      "authentication_required"
    ) {
      redirect("/auth/login");
    }

    // =====================================
    // OTHER RESTRICTIONS
    // =====================================

    return (
      <CommunityUnavailable
        reason={access.reason}
      />
    );
  }

  // =======================================
  // CHANNEL DIRECTORY
  // =======================================

  const directory =
    await getCommunityChannels();

  if (!directory) {
    return (
      <CommunityUnavailable
        reason="service_unavailable"
      />
    );
  }

  const categories = directory
    .map((category) => ({
      ...category,

      channels: category.channels.filter(
        (channel) =>
          channel.permissions.canView
      ),
    }))
    .filter(
      (category) =>
        category.channels.length > 0
    );

  const channels = categories.flatMap(
    (category) => category.channels
  );

  // =======================================
  // DEFAULT CHANNEL
  // =======================================

  const initialChannel =
    channels.find(
      (channel) =>
        channel.name === "general"
    ) ??
    channels[0] ??
    null;

  // =======================================
  // INITIAL MESSAGE HISTORY
  // =======================================

  const history = initialChannel
    ? await getCommunityMessages(
        initialChannel.id
      )
    : null;

  if (history && !history.success) {
    return (
      <CommunityUnavailable
        reason="service_unavailable"
      />
    );
  }

  // =======================================
  // COMMUNITY BOOTSTRAP
  // =======================================

  const bootstrap: CommunityBootstrap = {
    viewer: {
      id: user.id,

      username: user.username,

      displayName: user.displayName,

      avatarUrl: user.avatar ?? null,

      role: access.role,

      verified: user.verified,
    },

    categories,

    initialChannelId:
      initialChannel?.id ?? null,

    initialMessages:
      history?.success
        ? history.messages
        : [],

    pagination:
      history?.success
        ? history.pagination
        : {
            hasMore: false,
            nextCursor: null,
          },
  };

  // =======================================
  // COMMUNITY INTERFACE
  // =======================================

  return (
    <CommunityClient
      key={user.id}
      bootstrap={bootstrap}
    />
  );
}

// =========================================
// LOADING STATE
// =========================================

function CommunitySkeleton() {
  return (
    <div className="
      flex min-h-[75vh] flex-1
      animate-pulse overflow-hidden
    ">
      {/* SIDEBAR SKELETON */}

      <aside className="
        hidden w-64 shrink-0
        space-y-4 border-r
        border-border bg-surface/40
        p-5 md:block
      ">
        <div className="
          h-7 w-32 rounded bg-surface
        " />

        {Array.from(
          { length: 8 },
          (_, index) => (
            <div
              key={index}
              className="
                h-8 rounded-lg bg-surface
              "
            />
          )
        )}
      </aside>

      {/* CHANNEL SKELETON */}

      <div className="
        flex flex-1 flex-col
        items-center justify-center
      ">
        <MessagesSquare
          size={32}
          className="text-subtle"
        />

        <p className="
          mt-4 text-sm text-muted
        ">
          Connecting to community...
        </p>
      </div>
    </div>
  );
}

// =========================================
// PAGE
// =========================================

export default function CommunityPage() {
  return (
    <Suspense fallback={<CommunitySkeleton />}>
      <CommunityContent />
    </Suspense>
  );
}

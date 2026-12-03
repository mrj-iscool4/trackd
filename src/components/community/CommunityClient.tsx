
"use client";

import {
  useState,
  useRef,
  useCallback,
  useEffect,
} from "react";

import {
  MessagesSquare,
  LoaderCircle,
  CircleAlert,
  ShieldX,
  X,
  Menu,
} from "lucide-react";

import Link from "next/link";

import { fetchMessages } from
  "@/app/community/actions";

import { useCommunityRoom } from
  "@/hooks/community/useCommunityRoom";
import { createClient } from "@/lib/supabase/client";
import { createCommunityApi } from "@/lib/community/api";

import ChannelSidebar from "./ChannelSidebar";
import ChannelHeader from "./ChannelHeader";
import MessageList from "./MessageList";
import MessageComposer from "./MessageComposer";
import AutoModNotice from "./AutomodNotice";
import CommunityModeration, { type ModerationTarget } from "./CommunityModeration";
import CommunityUtilityDialog, { type CommunityUtility } from "./CommunityUtilityDialog";

import type {
  CommunityBootstrap,
  CommunityChannel,
  CommunityMessage,
  CommunityFailure,
  MessagePagination,
  ActiveCommunityMessage,
  CommunityViewer,
} from "@/types/community";

// =========================================
// TYPES
// =========================================

interface CommunityClientProps {
  bootstrap: CommunityBootstrap;
}

interface ChannelHistory {
  messages: CommunityMessage[];
  pagination: MessagePagination;
}

interface ChannelPanelProps {
  channel: CommunityChannel;

  viewer: CommunityViewer;

  history: ChannelHistory;

  onOpenSidebar: () => void;

  onAccessRevoked: (
    failure: CommunityFailure
  ) => void;

  onSelectChannel: (id: string) => void;
}

// =========================================
// SESSION REVOKED
// =========================================

function CommunitySessionRevoked({
  failure,
}: {
  failure: CommunityFailure;
}) {
  return (
    <section className="
      flex min-h-[65vh] w-full flex-1
      flex-col items-center justify-center
      bg-background px-6 py-12
    ">
      <div className="
        w-full max-w-lg rounded-2xl
        border border-border bg-surface p-8
      ">
        <div className="
          mx-auto flex size-16 items-center
          justify-center rounded-2xl
          border border-red-500/20
          bg-red-500/10 text-red-400
        ">
          <ShieldX size={30} />
        </div>

        <h1 className="
          mt-5 text-center text-xl
          font-semibold
        ">
          Community session ended
        </h1>

        <p className="
          mt-3 text-center text-sm
          leading-relaxed text-muted
        ">
          Your community access has been
          restricted by Trackd AutoMod.
        </p>

        <div className="
          mt-6 overflow-hidden rounded-xl
          border border-red-500/20
        ">
          <AutoModNotice
            failure={failure}
            onDismiss={() => {}}
          />
        </div>

        <p className="
          mt-5 text-center text-xs
          leading-relaxed text-muted
        ">
          This restriction does not itself
          affect gameplay access.
        </p>

        <div className="
          mt-6 grid gap-3 sm:grid-cols-2
        ">
          <Link
            href="/"
            className="
              rounded-lg border border-border
              px-4 py-3 text-center text-sm
              transition-colors
              hover:bg-surface-hover
            "
          >
            Return home
          </Link>

          <Link
            href="/contact"
            className="
              rounded-lg bg-primary
              px-4 py-3 text-center
              text-sm font-semibold
              text-background transition-colors
              hover:bg-primary-hover
            "
          >
            Contact support
          </Link>
        </div>
      </div>
    </section>
  );
}

// =========================================
// ACTIVE CHANNEL
// =========================================

function ChannelPanel({
  channel,
  viewer,
  history,
  onOpenSidebar,
  onAccessRevoked,
  onSelectChannel,
}: ChannelPanelProps) {
  const [replyingTo, setReplyingTo] =
    useState<ActiveCommunityMessage | null>(
      null
    );
  const [moderationTarget, setModerationTarget] =
    useState<ModerationTarget | null>(null);
  const [utility, setUtility] = useState<CommunityUtility | null>(null);

  // =======================================
  // MESSAGE MANAGEMENT
  // =======================================

  const chat = useCommunityRoom({
    channel,
    initialMessages: history.messages,
    onAccessDenied: () => onAccessRevoked({
      success: false,
      error: "Your community access has ended.",
      code: "automod_banned",
      banned: true,
    }),
  });

  const connection = chat.connection;

  // =======================================
  // ACCESS REVOCATION
  // =======================================

  useEffect(() => {
    if (
      chat.revoked &&
      chat.moderation
    ) {
      onAccessRevoked(chat.moderation);
    }
  }, [
    chat.revoked,
    chat.moderation,
    onAccessRevoked,
  ]);

  // =======================================
  // SEND MESSAGE
  // =======================================

  const handleSend = (
    content: string,
    replyToId: string | null
  ) => chat.send(content, replyToId);

  // =======================================
  // REVOKED ACCESS
  // =======================================

  if (
    chat.revoked &&
    chat.moderation
  ) {
    return (
      <CommunitySessionRevoked
        failure={chat.moderation}
      />
    );
  }

  // =======================================
  // RENDER CHANNEL
  // =======================================

  return (
    <div className="
      flex min-w-0 flex-1 flex-col
      overflow-hidden bg-surface/30
    ">
      {/* CHANNEL HEADER */}

      <ChannelHeader
        channel={channel}

        status={connection}

        refreshing={chat.refreshing}

        members={chat.members}

        onOpenSidebar={onOpenSidebar}

        onRefresh={chat.refresh}

        onOpenUtility={setUtility}
      />

      {/* AUTOMOD WARNING */}

      {chat.moderation && (
        <AutoModNotice
          failure={chat.moderation}
          onDismiss={chat.clearModeration}
        />
      )}

      {/* STANDARD ERROR */}

      {chat.error && (
        <div
          role="alert"
          className="
            flex shrink-0 items-center
            gap-2 border-b
            border-red-500/20
            bg-red-500/5 px-4 py-2.5
          "
        >
          <CircleAlert
            size={16}
            className="
              shrink-0 text-red-400
            "
          />

          <p className="
            min-w-0 flex-1 text-xs
            text-red-400
          ">
            {chat.error}
          </p>

          <button
            type="button"
            aria-label="Dismiss error"
          onClick={() => chat.setError(null)}
            className="
              rounded p-1 text-red-400
              hover:bg-red-500/10
            "
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* MESSAGE HISTORY */}

      <MessageList
        channel={channel}

        viewer={viewer}

        messages={chat.messages}

        pending={chat.pending}

        hasMore={chat.hasMore}

        loadingOlder={
          chat.loadingOlder
        }

        onLoadOlder={
          chat.loadOlder
        }

        onReply={
          setReplyingTo
        }

        onEdit={
          chat.edit
        }

        onDelete={(id) => {
          if (replyingTo?.id === id) {
            setReplyingTo(null);
          }

          void chat.remove(id);
        }}

        onRetry={(id) => {
          chat.retry(id);
        }}

        onDiscard={
          chat.discard
        }

        onReactionUpdate={chat.updateReaction}

        onReactionError={
          chat.setError
        }

        onModeration={setModerationTarget}

        onTogglePin={(message) => {
          void chat.api.command(
            message.pinned ? "unpin" : "pin",
            { messageId: message.id }
          ).then((result) => {
            if (!result.success) chat.setError(result.error);
            else void chat.refresh();
          });
        }}
      />

      {/* MESSAGE COMPOSER */}

      <MessageComposer
        channel={channel}

        replyingTo={replyingTo}

        sending={chat.sending}

        slowModeUntil={
          chat.slowModeUntil
        }

        onCancelReply={() =>
          setReplyingTo(null)
        }

        onSend={handleSend}
      />

      {moderationTarget && (
        <CommunityModeration
          api={chat.api}
          target={moderationTarget}
          onClose={() => setModerationTarget(null)}
          onSuccess={() => {
            setModerationTarget(null);
            void chat.refresh();
          }}
        />
      )}

      {utility && (
        <CommunityUtilityDialog
          api={chat.api}
          utility={utility}
          channelId={channel.id}
          onClose={() => setUtility(null)}
          onSelectChannel={onSelectChannel}
          onChanged={() => void chat.refresh()}
        />
      )}
    </div>
  );
}

// =========================================
// COMMUNITY CLIENT
// =========================================

export default function CommunityClient({
  bootstrap,
}: CommunityClientProps) {
  const [directoryApi] = useState(() =>
    createCommunityApi(createClient())
  );

  const [unread, setUnread] = useState<Record<string, number>>({});

  useEffect(() => {
    let active = true;
    const load = async () => {
      const result = await directoryApi.directory();
      if (active && result.success) setUnread(result.unread);
    };
    void load();
    const timer = window.setInterval(() => void load(), 30_000);
    return () => { active = false; window.clearInterval(timer); };
  }, [directoryApi]);

  // =======================================
  // STATE
  // =======================================

  const [channelId, setChannelId] =
    useState(bootstrap.initialChannelId);

  const [history, setHistory] =
    useState<ChannelHistory>({
      messages: bootstrap.initialMessages,
      pagination: bootstrap.pagination,
    });

  const [mobileOpen, setMobileOpen] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [restriction, setRestriction] =
    useState<CommunityFailure | null>(null);

  // =======================================
  // REFS
  // =======================================

  const requestVersion = useRef(0);

  const restrictedRef = useRef(false);

  // =======================================
  // CHANNEL DIRECTORY
  // =======================================

  const channels = bootstrap.categories.flatMap(
    (category) => category.channels
  );

  const channel = channels.find(
    (item) => item.id === channelId
  );

  // =======================================
  // COMMUNITY ACCESS REVOKED
  // =======================================

  const handleAccessRevoked = useCallback(
    (failure: CommunityFailure) => {
      restrictedRef.current = true;

      requestVersion.current++;

      setRestriction(failure);

      setMobileOpen(false);

      setLoading(false);

      setChannelId(null);

      setHistory({
        messages: [],
        pagination: {
          hasMore: false,
          nextCursor: null,
        },
      });

      setError(null);
    },
    []
  );

  // =======================================
  // CHANNEL SELECTION
  // =======================================

  async function selectChannel(
    id: string,
    force = false
  ) {
    if (restrictedRef.current) {
      return;
    }

    const selectedChannel = channels.find(
      (item) => item.id === id
    );

    if (
      !selectedChannel ||
      !selectedChannel.permissions.canView
    ) {
      return;
    }

    if (
      !force &&
      id === channelId &&
      !error
    ) {
      setMobileOpen(false);

      return;
    }

    const version =
      ++requestVersion.current;

    setChannelId(id);

    setMobileOpen(false);

    setError(null);

    setLoading(true);

    try {
      const result = await fetchMessages({
        channelId: id,
        limit: 50,
      });

      if (
        restrictedRef.current ||
        version !== requestVersion.current
      ) {
        return;
      }

      if (!result.success) {
        if (
          result.code === "automod_banned"
        ) {
          handleAccessRevoked(result);

          return;
        }

        setError(result.error);

        return;
      }

      setHistory({
        messages: result.messages,
        pagination: result.pagination,
      });
    } catch {
      if (
        !restrictedRef.current &&
        version === requestVersion.current
      ) {
        setError(
          "Unable to load this channel."
        );
      }
    } finally {
      if (
        !restrictedRef.current &&
        version === requestVersion.current
      ) {
        setLoading(false);
      }
    }
  }

  // =======================================
  // RESTRICTED SESSION
  // =======================================

  if (restriction) {
    return (
      <CommunitySessionRevoked
        failure={restriction}
      />
    );
  }

  // =======================================
  // RENDER COMMUNITY
  // =======================================

  return (
    <section className="
      relative flex
      h-[calc(100dvh-80px)]
      min-h-[480px] w-full
      overflow-hidden bg-background
    ">
      {/* CHANNEL SIDEBAR */}

      <ChannelSidebar
        categories={bootstrap.categories}

        unread={unread}

        viewer={bootstrap.viewer}

        selectedChannelId={channelId}

        mobileOpen={mobileOpen}

        onSelect={selectChannel}

        onClose={() =>
          setMobileOpen(false)
        }
      />

      {/* LOADING CHANNEL */}

      {loading ? (
        <div className="
          flex flex-1 flex-col
          items-center justify-center
        ">
          <LoaderCircle
            size={28}
            className="
              animate-spin text-primary
            "
          />

          <p className="
            mt-3 text-sm text-muted
          ">
            Loading channel...
          </p>
        </div>
      ) : error ? (

        /* CHANNEL ERROR */

        <div className="
          flex flex-1 flex-col
          items-center justify-center
          px-5 text-center
        ">
          <CircleAlert
            size={32}
            className="text-red-400"
          />

          <h3 className="
            mt-4 font-semibold
          ">
            Channel unavailable
          </h3>

          <p className="
            mt-2 text-sm text-muted
          ">
            {error}
          </p>

          <div className="
            mt-5 flex items-center gap-3
          ">
            <button
              type="button"
              onClick={() =>
                setMobileOpen(true)
              }
              className="
                rounded-lg border border-border
                px-4 py-2 text-sm md:hidden
              "
            >
              Channels
            </button>

            {channelId && (
              <button
                type="button"
                onClick={() =>
                  void selectChannel(
                    channelId,
                    true
                  )
                }
                className="
                  rounded-lg bg-primary
                  px-4 py-2 text-sm font-medium
                  text-background
                "
              >
                Try again
              </button>
            )}
          </div>
        </div>
      ) : channel ? (

        /* ACTIVE CHANNEL */

        <ChannelPanel
          key={channel.id}

          channel={channel}

          viewer={bootstrap.viewer}

          history={history}

          onAccessRevoked={
            handleAccessRevoked
          }

          onSelectChannel={(id) => { void selectChannel(id); }}

          onOpenSidebar={() =>
            setMobileOpen(true)
          }
        />
      ) : (

        /* NO AVAILABLE CHANNELS */

        <div className="
          flex flex-1 flex-col
          items-center justify-center
          px-5 text-center
        ">
          <button
            type="button"
            aria-label="Open channels"
            onClick={() =>
              setMobileOpen(true)
            }
            className="
              mb-5 rounded-lg
              border border-border p-3
              text-muted md:hidden
            "
          >
            <Menu size={20} />
          </button>

          <MessagesSquare
            size={40}
            className="text-subtle"
          />

          <h3 className="
            mt-4 font-semibold
          ">
            No available channels
          </h3>

          <p className="
            mt-2 text-sm text-muted
          ">
            There are no channels
            available to your account.
          </p>
        </div>
      )}
    </section>
  );
}

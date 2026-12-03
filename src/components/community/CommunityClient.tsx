
"use client";

import {
  useState,
  useRef,
  useCallback,
} from "react";

import {
  MessagesSquare,
  LoaderCircle,
  CircleAlert,
  X,
  Menu,
} from "lucide-react";

import { fetchMessages } from "@/app/community/actions";

import { useCommunityRealtime } from
  "@/hooks/community/useCommunityRealtime";

import { useCommunityMessages } from
  "@/hooks/community/useCommunityMessages";

import ChannelSidebar from "./ChannelSidebar";
import ChannelHeader from "./ChannelHeader";
import MessageList from "./MessageList";
import MessageComposer from "./MessageComposer";

import type {
  CommunityBootstrap,
  CommunityChannel,
  CommunityMessage,
  MessagePagination,
  ActiveCommunityMessage,
  CommunityViewer,
} from "@/types/community";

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
}

// =========================================
// ACTIVE CHANNEL
// =========================================

function ChannelPanel({
  channel,
  viewer,
  history,
  onOpenSidebar,
}: ChannelPanelProps) {
  const [replyingTo, setReplyingTo] =
    useState<ActiveCommunityMessage | null>(
      null
    );

  const chat = useCommunityMessages({
    channelId: channel.id,

    initialMessages: history.messages,

    initialPagination: history.pagination,
  });

  const handleRealtimeChange =
    useCallback(() => {
      void chat.refresh();
    }, [chat.refresh]);

  const connection =
    useCommunityRealtime({
      channelId: channel.id,

      enabled: true,

      onChange: handleRealtimeChange,
    });

  const handleSend = useCallback(
    (
      content: string,
      replyToId: string | null
    ) => {
      return chat.send(
        content,

        replyToId,

        channel.slowModeSeconds
      );
    },
    [
      chat.send,
      channel.slowModeSeconds,
    ]
  );

  return (
    <main className="
      flex min-w-0 flex-1 flex-col
      overflow-hidden bg-surface/30
    ">
      <ChannelHeader
        channel={channel}

        status={connection}

        refreshing={chat.refreshing}

        onOpenSidebar={onOpenSidebar}

        onRefresh={chat.refresh}
      />

      {chat.error && (
        <div className="
          flex shrink-0 items-center
          gap-2 border-b
          border-red-500/20
          bg-red-500/5 px-4 py-2.5
        ">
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
            onClick={chat.clearError}
            className="
              rounded p-1 text-red-400
            "
          >
            <X size={14} />
          </button>
        </div>
      )}

      <MessageList
        channel={channel}

        viewer={viewer}

        messages={chat.messages}

        onReactionUpdate={chat.updateMessage}
        onReactionError={chat.setError}

        pending={chat.pending}

        hasMore={
          chat.pagination.hasMore
        }

        loadingOlder={chat.loadingOlder}

        onLoadOlder={chat.loadOlder}

        onReply={setReplyingTo}

        onEdit={chat.edit}

        onDelete={(id) => {
          if (replyingTo?.id === id) {
            setReplyingTo(null);
          }

          void chat.remove(id);
        }}

        onRetry={(id) =>
          chat.retry(
            id,
            channel.slowModeSeconds
          )
        }

        onDiscard={chat.discard}
      />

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
    </main>
  );
}

// =========================================
// COMMUNITY CLIENT
// =========================================

export default function CommunityClient({
  bootstrap,
}: CommunityClientProps) {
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

  const requestVersion = useRef(0);

  const channels =
    bootstrap.categories.flatMap(
      (category) => category.channels
    );

  const channel = channels.find(
    (item) => item.id === channelId
  );

  async function selectChannel(
    id: string,
    force = false
  ) {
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
        version !== requestVersion.current
      ) return;

      if (!result.success) {
        setError(result.error);
        return;
      }

      setHistory({
        messages: result.messages,

        pagination: result.pagination,
      });
    } catch {
      if (
        version === requestVersion.current
      ) {
        setError(
          "Unable to load this channel."
        );
      }
    } finally {
      if (
        version === requestVersion.current
      ) {
        setLoading(false);
      }
    }
  }

  return (
    <section className="
      relative flex
      h-[calc(100dvh-80px)]
      min-h-[480px] w-full
      overflow-hidden bg-background
    ">
      <ChannelSidebar
        categories={bootstrap.categories}

        viewer={bootstrap.viewer}

        selectedChannelId={channelId}

        mobileOpen={mobileOpen}

        onSelect={selectChannel}

        onClose={() =>
          setMobileOpen(false)
        }
      />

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
                  selectChannel(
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
        <ChannelPanel
          key={channel.id}

          channel={channel}

          viewer={bootstrap.viewer}

          history={history}

          onOpenSidebar={() =>
            setMobileOpen(true)
          }
        />
      ) : (
        <div className="
          flex flex-1 flex-col
          items-center justify-center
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

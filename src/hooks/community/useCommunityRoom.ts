
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { createCommunityApi } from "@/lib/community/api";

import {
  sendMessage,
  editMessage,
  deleteMessage,
} from "@/app/community/actions";

import type {
  CommunityChannel,
  CommunityMessage,
  CommunityFailure,
  CommunityConnectionStatus,
  PendingCommunityMessage,
} from "@/types/community";

import type {
  RoomMessage,
  OnlineMember,
} from "@/types/community-room";

const PAGE_SIZE = 50;
const MAX_HISTORY = 500;

interface Options {
  channel: CommunityChannel;
  initialMessages?: CommunityMessage[];
  onAccessDenied: () => void;
}

function extendMessage(
  message: CommunityMessage
): RoomMessage {
  return {
    ...message,
    mentions: [],
    mentionsMe: false,
  };
}

function mergeMessage(
  messages: RoomMessage[],
  message: RoomMessage
) {
  return [
    ...messages.filter((item) => item.id !== message.id),
    message,
  ].sort(
    (a, b) =>
      Date.parse(a.createdAt) -
        Date.parse(b.createdAt) ||
      a.id.localeCompare(b.id)
  );
}

export function useCommunityRoom({
  channel,
  initialMessages = [],
  onAccessDenied,
}: Options) {
  const router = useRouter();

  const [client] = useState(() => createClient());

  const api = useMemo(
    () => createCommunityApi(client),
    [client]
  );

  const [messages, setMessages] =
    useState<RoomMessage[]>(() => initialMessages.map(extendMessage));

  const [pending, setPending] =
    useState<PendingCommunityMessage[]>([]);

  const [members, setMembers] =
    useState<OnlineMember[]>([]);

  const [permissions, setPermissions] =
    useState(channel.permissions);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [historyLimit, setHistoryLimit] = useState(PAGE_SIZE);

  const [sending, setSending] = useState(false);
  const [busy, setBusy] = useState(false);
  const [revoked, setRevoked] = useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [moderation, setModeration] =
    useState<CommunityFailure | null>(null);

  const [connection, setConnection] =
    useState<CommunityConnectionStatus>("connecting");

  const [slowModeUntil, setSlowModeUntil] =
    useState(0);

  const mounted = useRef(false);
  const revokedRef = useRef(false);
  const generation = useRef(0);

  const snapshotLock = useRef(false);
  const mutationLock = useRef(false);
  const presenceLock = useRef(false);

  const dirty = useRef(false);
  const limit = useRef(PAGE_SIZE);
  const lastRefresh = useRef(0);
  const lastPresence = useRef(0);
  const typingUntil = useRef(0);
  const readId = useRef<string | null>(null);

  const refreshTimer = useRef<
    ReturnType<typeof setTimeout> | undefined
  >(undefined);

  const denyRef = useRef(onAccessDenied);

  useEffect(() => {
    denyRef.current = onAccessDenied;
  }, [onAccessDenied]);

  const active = useCallback(
    () => mounted.current && !revokedRef.current,
    []
  );

  const revoke = useCallback(
    (failure?: CommunityFailure) => {
      if (!active()) return;

      revokedRef.current = true;
      generation.current++;

      setRevoked(true);
      setMessages([]);
      setPending([]);
      setMembers([]);
      setLoading(false);
      setHasMore(false);
      setConnection("disconnected");

      setPermissions({
        canView: false,
        canSend: false,
        canReact: false,
        canReply: false,
        canMention: false,
        timedOut: false,
      });

      if (failure) setModeration(failure);

      denyRef.current();
      router.refresh();
    },
    [active, router]
  );

  const refresh = useCallback(async () => {
    if (!active()) return;

    if (snapshotLock.current || mutationLock.current) {
      dirty.current = true;
      return;
    }

    snapshotLock.current = true;
    dirty.current = false;
    setRefreshing(true);

    const version = generation.current;

    try {
      const result = await api.room(
        channel.id,
        limit.current
      );

      if (!active() || version !== generation.current) {
        return;
      }

      if (!result.success) {
        if (
          result.code === "access_denied" ||
          result.code === "channel_denied"
        ) {
          revoke();
          return;
        }

        setError(result.error);
        return;
      }

      if (result.channelId !== channel.id) return;

      setMessages(result.messages);
      setPermissions(result.permissions);
      setHasMore(result.hasMore);
      setError(null);
    } finally {
      snapshotLock.current = false;
      lastRefresh.current = Date.now();

      if (active()) {
        setLoading(false);
        setRefreshing(false);
        setLoadingOlder(false);
      }
    }
  }, [active, api, channel.id, revoke]);

  const scheduleRefresh = useCallback(() => {
    if (!active()) return;

    dirty.current = true;

    if (refreshTimer.current) return;

    const delay = Math.max(
      250,
      3000 - (Date.now() - lastRefresh.current)
    );

    refreshTimer.current = setTimeout(() => {
      refreshTimer.current = undefined;
      void refresh();
    }, delay);
  }, [active, refresh]);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (revoked) return;

    let disposed = false;

    let subscription:
      ReturnType<typeof client.channel> | null = null;

    async function connect() {
      try {
        await client.realtime.setAuth();

        if (disposed || !active()) return;

        subscription = client.channel(
          `trackd:community:channel:${channel.id}`,
          {
            config: { private: true },
          }
        );

        subscription
          .on(
            "broadcast",
            { event: "messages.changed" },
            scheduleRefresh
          )
          .subscribe((status) => {
            if (disposed || !active()) return;

            switch (status) {
              case "SUBSCRIBED":
                setConnection("connected");
                scheduleRefresh();
                break;

              case "CHANNEL_ERROR":
                setConnection("error");
                break;

              case "TIMED_OUT":
                setConnection("reconnecting");
                break;

              case "CLOSED":
                setConnection("disconnected");
                break;
            }
          });
      } catch {
        if (!disposed && active()) {
          setConnection("error");
        }
      }
    }

    function onVisible() {
      if (document.visibilityState === "visible") {
        scheduleRefresh();
      }
    }

    function onOffline() {
      setConnection("disconnected");
    }

    const periodic = setInterval(() => {
      if (document.visibilityState === "visible") {
        scheduleRefresh();
      }
    }, 15000);

    const deferred = setInterval(() => {
      if (
        dirty.current &&
        !snapshotLock.current &&
        !mutationLock.current &&
        document.visibilityState === "visible"
      ) {
        scheduleRefresh();
      }
    }, 3000);

    document.addEventListener(
      "visibilitychange",
      onVisible
    );

    window.addEventListener("online", onVisible);
    window.addEventListener("offline", onOffline);

    void refresh();
    void connect();

    return () => {
      disposed = true;

      clearInterval(periodic);
      clearInterval(deferred);
      clearTimeout(refreshTimer.current);

      refreshTimer.current = undefined;

      document.removeEventListener(
        "visibilitychange",
        onVisible
      );

      window.removeEventListener("online", onVisible);
      window.removeEventListener("offline", onOffline);

      if (subscription) {
        void client.removeChannel(subscription);
      }
    };
  }, [
    active,
    channel.id,
    client,
    refresh,
    revoked,
    scheduleRefresh,
  ]);

  const heartbeat = useCallback(async () => {
    if (!active() || presenceLock.current) return;

    const visible =
      document.visibilityState === "visible";

    if (Date.now() - lastPresence.current < 4000) {
      return;
    }

    presenceLock.current = true;
    lastPresence.current = Date.now();

    try {
      const result = await api.presence(
        channel.id,
        visible && typingUntil.current > Date.now(),
        visible
      );

      if (!active()) return;

      if (result.success) {
        setMembers(visible ? result.members : []);
      } else {
        setMembers([]);
      }
    } finally {
      presenceLock.current = false;
    }
  }, [active, api, channel.id]);

  useEffect(() => {
    if (revoked) return;

    void heartbeat();

    const interval = setInterval(heartbeat, 6000);

    document.addEventListener(
      "visibilitychange",
      heartbeat
    );

    return () => {
      clearInterval(interval);

      document.removeEventListener(
        "visibilitychange",
        heartbeat
      );
    };
  }, [heartbeat, revoked]);

  function typing() {
    if (!permissions.canSend || !active()) return;

    typingUntil.current = Date.now() + 5000;
    void heartbeat();
  }

  const loadOlder = useCallback(async () => {
    if (
      !active() ||
      !hasMore ||
      snapshotLock.current ||
      mutationLock.current ||
      limit.current >= MAX_HISTORY
    ) return;

    limit.current = Math.min(
      MAX_HISTORY,
      limit.current + PAGE_SIZE
    );

    setHistoryLimit(limit.current);
    setLoadingOlder(true);

    await refresh();
  }, [active, hasMore, refresh]);

  const markRead = useCallback(async () => {
    if (
      !active() ||
      document.visibilityState !== "visible"
    ) return;

    const latest = messages[messages.length - 1];

    if (!latest || readId.current === latest.id) {
      return;
    }

    readId.current = latest.id;

    const result = await api.markRead(
      channel.id,
      latest.id
    );

    if (
      !result.success &&
      readId.current === latest.id
    ) {
      readId.current = null;
    }
  }, [active, api, channel.id, messages]);

  useEffect(() => {
    void markRead();
  }, [markRead]);

  const handleFailure = useCallback(
    (failure: CommunityFailure) => {
      if (failure.code === "automod_banned") {
        revoke(failure);
        return true;
      }

      if (failure.code === "automod_blocked") {
        setModeration(failure);
        return true;
      }

      setError(failure.error);

      if (failure.retryAfter) {
        setSlowModeUntil(
          Date.now() + failure.retryAfter * 1000
        );
      }

      return false;
    },
    [revoke]
  );

  const deliver = useCallback(
    async (item: PendingCommunityMessage) => {
      if (
        !active() ||
        mutationLock.current ||
        !permissions.canSend ||
        item.channelId !== channel.id
      ) return false;

      mutationLock.current = true;
      generation.current++;

      setSending(true);
      setError(null);
      setModeration(null);

      setPending((current) => [
        ...current.filter(
          (message) =>
            message.clientMessageId !== item.clientMessageId
        ),
        { ...item, status: "sending" },
      ]);

      try {
        const result = await sendMessage({
          channelId: channel.id,
          content: item.content,
          clientMessageId: item.clientMessageId,
          replyToId: item.replyToId,
        });

        if (!active()) return false;

        if (!result.success) {
          const moderated = handleFailure(result);

          setPending((current) =>
            moderated
              ? current.filter(
                  (message) =>
                    message.clientMessageId !== item.clientMessageId
                )
              : current.map((message) =>
                  message.clientMessageId === item.clientMessageId
                    ? { ...message, status: "failed" }
                    : message
                )
          );

          return false;
        }

        setMessages((current) =>
          mergeMessage(
            current,
            extendMessage(result.message)
          )
        );

        setPending((current) =>
          current.filter(
            (message) =>
              message.clientMessageId !== item.clientMessageId
          )
        );

        setSlowModeUntil(
          Date.parse(result.message.createdAt) +
          channel.slowModeSeconds * 1000
        );

        typingUntil.current = 0;

        return true;
      } catch {
        if (active()) {
          setPending((current) =>
            current.map((message) =>
              message.clientMessageId === item.clientMessageId
                ? { ...message, status: "failed" }
                : message
            )
          );

          setError("Message delivery could not be confirmed.");
        }

        return false;
      } finally {
        mutationLock.current = false;

        if (active()) {
          setSending(false);
          scheduleRefresh();
        }
      }
    },
    [
      active,
      channel.id,
      channel.slowModeSeconds,
      permissions.canSend,
      handleFailure,
      scheduleRefresh,
    ]
  );

  async function send(
    content: string,
    replyToId: string | null
  ) {
    if (
      !content.trim() ||
      Date.now() < slowModeUntil
    ) return false;

    return deliver({
      clientMessageId: crypto.randomUUID(),
      channelId: channel.id,
      content: content.trim(),
      replyToId,
      createdAt: new Date().toISOString(),
      status: "sending",
    });
  }

  function retry(id: string) {
    const item = pending.find(
      (message) => message.clientMessageId === id
    );

    if (
      item?.status === "failed" &&
      Date.now() >= slowModeUntil
    ) {
      void deliver(item);
    }
  }

  function discard(id: string) {
    setPending((current) =>
      current.filter(
        (item) => item.clientMessageId !== id
      )
    );
  }

  async function edit(
    id: string,
    content: string
  ): Promise<boolean> {
    if (
      !active() ||
      mutationLock.current ||
      !permissions.canSend ||
      !content.trim()
    ) return false;

    mutationLock.current = true;
    generation.current++;
    setBusy(true);

    try {
      const result = await editMessage({
        messageId: id,
        content,
      });

      if (!active()) return false;

      if (!result.success) {
        handleFailure(result);
        return false;
      }

      setMessages((current) =>
        current.map((message) =>
          message.id === id
            ? extendMessage(result.message)
            : message
        )
      );

      return true;
    } catch {
      if (active()) setError("Unable to edit message.");
      return false;
    } finally {
      mutationLock.current = false;

      if (active()) {
        setBusy(false);
        scheduleRefresh();
      }
    }
  }

  async function remove(id: string) {
    if (!active() || mutationLock.current) return;

    mutationLock.current = true;
    generation.current++;
    setBusy(true);

    try {
      const result = await deleteMessage(id);

      if (!active()) return;

      if (!result.success) {
        handleFailure(result);
        return;
      }

      setMessages((current) =>
        current.map((message): RoomMessage =>
          message.id === id
            ? {
                id: message.id,
                channelId: message.channelId,
                createdAt: message.createdAt,
                deletedAt: new Date().toISOString(),
                deleted: true,
                content: null,
                author: null,
                replyTo: null,
                reactions: [],
                pinned: false,
                isOwnMessage: false,
                mentions: [],
                mentionsMe: false,
              }
            : message
        )
      );
    } catch {
      if (active()) setError("Unable to delete message.");
    } finally {
      mutationLock.current = false;

      if (active()) {
        setBusy(false);
        scheduleRefresh();
      }
    }
  }

  function updateReaction(message: CommunityMessage) {
    if (
      !active() ||
      message.channelId !== channel.id
    ) return;

    generation.current++;

    setMessages((current) =>
      current.map((existing) => {
        if (existing.id !== message.id) return existing;
        if (existing.deleted) return existing;

        if (message.deleted) {
          return extendMessage(message);
        }

        return {
          ...existing,
          reactions: message.reactions,
        };
      })
    );

    scheduleRefresh();
  }

  return {
    api,
    messages,
    pending,
    members,
    permissions,
    loading,
    refreshing,
    loadingOlder,
    hasMore,
    historyLimit,
    sending,
    busy,
    revoked,
    connection,
    error,
    moderation,
    slowModeUntil,
    refresh,
    scheduleRefresh,
    loadOlder,
    markRead,
    typing,
    send,
    retry,
    discard,
    edit,
    remove,
    updateReaction,
    setError,
    clearModeration: () => setModeration(null),
  };
}


"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  fetchMessages,
  sendMessage,
  editMessage,
  deleteMessage,
} from "@/app/community/actions";

import type {
  CommunityMessage,
  MessagePagination,
  PendingCommunityMessage,
} from "@/types/community";

interface MessageOptions {
  channelId: string;

  initialMessages: CommunityMessage[];

  initialPagination: MessagePagination;
}

function mergeMessages(
  existing: CommunityMessage[],
  incoming: CommunityMessage[]
): CommunityMessage[] {
  const map = new Map<
    string,
    CommunityMessage
  >();

  for (const message of existing) {
    map.set(message.id, message);
  }

  for (const message of incoming) {
    map.set(message.id, message);
  }

  return [...map.values()].sort((a, b) => {
    const difference =
      new Date(a.createdAt).getTime() -
      new Date(b.createdAt).getTime();

    return (
      difference ||
      a.id.localeCompare(b.id)
    );
  });
}

export function useCommunityMessages({
  channelId,
  initialMessages,
  initialPagination,
}: MessageOptions) {
  const [messages, setMessages] =
    useState(initialMessages);

  const [pagination, setPagination] =
    useState(initialPagination);

  const [pending, setPending] =
    useState<PendingCommunityMessage[]>([]);

  const [error, setError] =
    useState<string | null>(null);

  const [loadingOlder, setLoadingOlder] =
    useState(false);

  const [refreshing, setRefreshing] =
    useState(false);

  const [sending, setSending] =
    useState(false);

  const [slowModeUntil, setSlowModeUntil] =
    useState(0);

  const mounted = useRef(false);

  const refreshLock = useRef(false);

  const paginationLock = useRef(false);

  const sendLock = useRef(false);

  const mutationVersion = useRef(0);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  // =======================================
  // REFRESH LATEST MESSAGES
  // =======================================

  const refresh = useCallback(async () => {
    if (
      refreshLock.current ||
      sendLock.current
    ) return;

    refreshLock.current = true;

    const version = mutationVersion.current;

    setRefreshing(true);

    try {
      const result = await fetchMessages({
        channelId,
        limit: 50,
      });

      if (!mounted.current) return;

      if (
        version !== mutationVersion.current
      ) return;

      if (!result.success) {
        setError(result.error);

        if (
          result.error ===
            "Channel unavailable" ||
          result.error ===
            "Authentication required"
        ) {
          setMessages([]);
          setPending([]);

          setPagination({
            hasMore: false,
            nextCursor: null,
          });
        }

        return;
      }

      // Replace the recent message window
      // rather than retaining stale entries.

      setMessages(result.messages);
      setPagination(result.pagination);
      setError(null);
    } catch {
      if (mounted.current) {
        setError(
          "Unable to refresh messages."
        );
      }
    } finally {
      refreshLock.current = false;

      if (mounted.current) {
        setRefreshing(false);
      }
    }
  }, [channelId]);

  // =======================================
  // LOAD OLDER MESSAGES
  // =======================================

  const loadOlder = useCallback(async () => {
    if (
      !pagination.hasMore ||
      !pagination.nextCursor ||
      paginationLock.current ||
      refreshLock.current
    ) {
      return;
    }

    paginationLock.current = true;

    const version = mutationVersion.current;

    setLoadingOlder(true);

    try {
      const result = await fetchMessages({
        channelId,

        limit: 50,

        beforeId:
          pagination.nextCursor,
      });

      if (!mounted.current) return;

      if (
        version !== mutationVersion.current
      ) return;

      if (!result.success) {
        setError(result.error);
        return;
      }

      setMessages((current) =>
        mergeMessages(
          current,
          result.messages
        )
      );

      setPagination(result.pagination);

      setError(null);
    } catch {
      if (mounted.current) {
        setError(
          "Unable to load older messages."
        );
      }
    } finally {
      paginationLock.current = false;

      if (mounted.current) {
        setLoadingOlder(false);
      }
    }
  }, [
    channelId,
    pagination,
  ]);

  // =======================================
  // DELIVER OPTIMISTIC MESSAGE
  // =======================================

  const deliver = useCallback(
    async (
      message: PendingCommunityMessage,
      slowModeSeconds: number
    ): Promise<boolean> => {
      if (
        sendLock.current ||
        message.channelId !== channelId
      ) return false;

      sendLock.current = true;
      mutationVersion.current++;

      setSending(true);
      setError(null);

      setPending((current) => [
        ...current.filter(
          (item) =>
            item.clientMessageId !==
            message.clientMessageId
        ),
        {
          ...message,
          status: "sending",
        },
      ]);

      try {
        const result = await sendMessage({
          channelId: message.channelId,

          content: message.content,

          clientMessageId:
            message.clientMessageId,

          replyToId: message.replyToId,
        });

        if (!mounted.current) {
          return false;
        }

        if (!result.success) {
          setPending((current) =>
            current.map((item) =>
              item.clientMessageId ===
              message.clientMessageId
                ? {
                    ...item,
                    status: "failed",
                  }
                : item
            )
          );

          setError(result.error);

          if (result.retryAfter) {
            setSlowModeUntil(
              Date.now() +
              result.retryAfter * 1000
            );
          }

          return false;
        }

        mutationVersion.current++;

        setMessages((current) =>
          mergeMessages(
            current,
            [result.message]
          )
        );

        setPending((current) =>
          current.filter(
            (item) =>
              item.clientMessageId !==
              message.clientMessageId
          )
        );

        setSlowModeUntil(
          new Date(
            result.message.createdAt
          ).getTime() +
          slowModeSeconds * 1000
        );

        return true;
      } catch {
        if (mounted.current) {
          setPending((current) =>
            current.map((item) =>
              item.clientMessageId ===
              message.clientMessageId
                ? {
                    ...item,
                    status: "failed",
                  }
                : item
            )
          );

          setError(
            "Message delivery failed. You can retry."
          );
        }

        return false;
      } finally {
        sendLock.current = false;

        if (mounted.current) {
          setSending(false);
        }
      }
    },
    [channelId]
  );

  // =======================================
  // SEND MESSAGE
  // =======================================

  const send = useCallback(
    async (
      content: string,
      replyToId: string | null,
      slowModeSeconds: number
    ) => {
      const trimmed = content.trim();

      if (
        !trimmed ||
        sendLock.current ||
        Date.now() < slowModeUntil
      ) {
        return false;
      }

      return deliver(
        {
          clientMessageId:
            crypto.randomUUID(),

          channelId,

          content: trimmed,

          replyToId,

          createdAt:
            new Date().toISOString(),

          status: "sending",
        },

        slowModeSeconds
      );
    },
    [
      channelId,
      deliver,
      slowModeUntil,
    ]
  );

  // =======================================
  // RETRY FAILED MESSAGE
  // =======================================

  const retry = useCallback(
    (
      clientMessageId: string,
      slowModeSeconds: number
    ) => {
      const message = pending.find(
        (item) =>
          item.clientMessageId ===
          clientMessageId
      );

      if (
        !message ||
        message.status !== "failed" ||
        Date.now() < slowModeUntil
      ) {
        return;
      }

      void deliver(
        message,
        slowModeSeconds
      );
    },
    [
      pending,
      deliver,
      slowModeUntil,
    ]
  );

  const discard = useCallback(
    (clientMessageId: string) => {
      setPending((current) =>
        current.filter(
          (item) =>
            item.clientMessageId !==
            clientMessageId
        )
      );
    },
    []
  );

  // =======================================
  // EDIT MESSAGE
  // =======================================

  const edit = useCallback(
    async (
      messageId: string,
      content: string
    ): Promise<boolean> => {
      try {
        mutationVersion.current++;

        const result = await editMessage({
          messageId,
          content,
        });

        if (!mounted.current) return false;

        if (!result.success) {
          setError(result.error);
          return false;
        }

        mutationVersion.current++;

        setMessages((current) =>
          mergeMessages(
            current,
            [result.message]
          )
        );

        setError(null);

        return true;
      } catch {
        if (mounted.current) {
          setError(
            "Unable to edit your message."
          );
        }

        return false;
      }
    },
    []
  );

  // =======================================
  // DELETE MESSAGE
  // =======================================

  const remove = useCallback(
    async (messageId: string) => {
      try {
        mutationVersion.current++;

        const result =
          await deleteMessage(messageId);

        if (!mounted.current) return;

        if (!result.success) {
          setError(result.error);
          return;
        }

        mutationVersion.current++;

        setMessages((current) =>
          current.map((message) =>
            message.id === messageId
              ? {
                  id: message.id,

                  channelId:
                    message.channelId,

                  createdAt:
                    message.createdAt,

                  deletedAt:
                    new Date().toISOString(),

                  deleted: true,

                  content: null,

                  author: null,

                  replyTo: null,

                  reactions: [],

                  pinned: false,

                  isOwnMessage: false,
                }
              : message
          )
        );

        setError(null);
      } catch {
        if (mounted.current) {
          setError(
            "Unable to delete your message."
          );
        }
      }
    },
    []
  );

  const updateMessage = useCallback(
  (message: CommunityMessage) => {
    if (message.channelId !== channelId) {
      return;
    }

    mutationVersion.current++;

    setMessages((current) =>
      current.map((existing) => {
        if (existing.id !== message.id) {
          return existing;
        }

        if (existing.deleted && !message.deleted) {
          return existing;
        }

        if (message.deleted) {
          return message;
        }

        return {
          ...existing,
          reactions: message.reactions,
        };
      })
    );
  },
  [channelId]
);

  return {
    messages,

    pagination,

    pending,

    error,

    sending,

    refreshing,

    loadingOlder,

    slowModeUntil,

    refresh,

    loadOlder,

    updateMessage,
setError,

    send,

    retry,

    discard,

    edit,

    remove,

    clearError: () => setError(null),
  };
}

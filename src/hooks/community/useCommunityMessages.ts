
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { useRouter } from "next/navigation";

import {
  fetchMessages,
  sendMessage,
  editMessage,
  deleteMessage,
} from "@/app/community/actions";

import type {
  CommunityMessage,
  CommunityFailure,
  MessagePagination,
  PendingCommunityMessage,
} from "@/types/community";

// =========================================
// TYPES
// =========================================

interface MessageOptions {
  channelId: string;
  initialMessages: CommunityMessage[];
  initialPagination: MessagePagination;
}

// =========================================
// MESSAGE UTILITIES
// =========================================

function mergeMessages(
  existing: CommunityMessage[],
  incoming: CommunityMessage[]
): CommunityMessage[] {
  const map = new Map<string, CommunityMessage>();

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

    return difference || a.id.localeCompare(b.id);
  });
}

// =========================================
// COMMUNITY MESSAGE HOOK
// =========================================

export function useCommunityMessages({
  channelId,
  initialMessages,
  initialPagination,
}: MessageOptions) {
  const router = useRouter();

  // =======================================
  // STATE
  // =======================================

  const [messages, setMessages] =
    useState(initialMessages);

  const [pagination, setPagination] =
    useState(initialPagination);

  const [pending, setPending] =
    useState<PendingCommunityMessage[]>([]);

  const [error, setError] =
    useState<string | null>(null);

  const [moderation, setModeration] =
    useState<CommunityFailure | null>(null);

  const [accessRevoked, setAccessRevoked] =
    useState(false);

  const [loadingOlder, setLoadingOlder] =
    useState(false);

  const [refreshing, setRefreshing] =
    useState(false);

  const [sending, setSending] =
    useState(false);

  const [slowModeUntil, setSlowModeUntil] =
    useState(0);

  // =======================================
  // REFS
  // =======================================

  const mounted = useRef(false);

  const refreshLock = useRef(false);

  const paginationLock = useRef(false);

  const sendLock = useRef(false);

  const mutationLock = useRef(false);

  const mutationVersion = useRef(0);

  const accessRevokedRef = useRef(false);

  // =======================================
  // COMPONENT LIFECYCLE
  // =======================================

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  // =======================================
  // REVOKE COMMUNITY ACCESS
  // =======================================

  const revokeAccess = useCallback(
    (failure: CommunityFailure) => {
      if (
        !mounted.current ||
        accessRevokedRef.current
      ) {
        return;
      }

      accessRevokedRef.current = true;

      mutationVersion.current++;

      setAccessRevoked(true);

      setModeration(failure);

      setMessages([]);

      setPending([]);

      setError(null);

      setSending(false);

      setRefreshing(false);

      setLoadingOlder(false);

      setPagination({
        hasMore: false,
        nextCursor: null,
      });

      router.refresh();
    },
    [router]
  );

  // =======================================
  // AUTOMOD RESPONSE HANDLER
  // =======================================

  const handleModerationFailure = useCallback(
    (failure: CommunityFailure): boolean => {
      if (
        failure.code !== "automod_blocked" &&
        failure.code !== "automod_banned"
      ) {
        return false;
      }

      if (
        !mounted.current ||
        accessRevokedRef.current
      ) {
        return true;
      }

      if (failure.code === "automod_banned") {
        revokeAccess(failure);

        return true;
      }

      setModeration(failure);

      setError(null);

      return true;
    },
    [revokeAccess]
  );

  // =======================================
  // REFRESH LATEST MESSAGES
  // =======================================

  const refresh = useCallback(async () => {
    if (
      !mounted.current ||
      accessRevokedRef.current ||
      refreshLock.current ||
      paginationLock.current ||
      mutationLock.current
    ) {
      return;
    }

    refreshLock.current = true;

    const version = mutationVersion.current;

    setRefreshing(true);

    try {
      const result = await fetchMessages({
        channelId,
        limit: 50,
      });

      if (
        !mounted.current ||
        accessRevokedRef.current ||
        version !== mutationVersion.current
      ) {
        return;
      }

      if (!result.success) {
        if (handleModerationFailure(result)) {
          return;
        }

        setError(result.error);

        // Clear potentially inaccessible history.
        // The server-rendered page will recheck access.

        setMessages([]);

        setPending([]);

        setPagination({
          hasMore: false,
          nextCursor: null,
        });

        router.refresh();

        return;
      }

      // Replace the latest authoritative window.
      // Older-history reconciliation will be
      // improved in the optimisation phase.

      setMessages(result.messages);

      setPagination(result.pagination);

      setError(null);
    } catch {
      if (
        mounted.current &&
        !accessRevokedRef.current
      ) {
        setError("Unable to refresh messages.");
      }
    } finally {
      refreshLock.current = false;

      if (mounted.current) {
        setRefreshing(false);
      }
    }
  }, [
    channelId,
    handleModerationFailure,
    router,
  ]);

  // =======================================
  // LOAD OLDER MESSAGES
  // =======================================

  const loadOlder = useCallback(async () => {
    if (
      !mounted.current ||
      accessRevokedRef.current ||
      !pagination.hasMore ||
      !pagination.nextCursor ||
      paginationLock.current ||
      refreshLock.current ||
      mutationLock.current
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
        beforeId: pagination.nextCursor,
      });

      if (
        !mounted.current ||
        accessRevokedRef.current ||
        version !== mutationVersion.current
      ) {
        return;
      }

      if (!result.success) {
        if (!handleModerationFailure(result)) {
          setError(result.error);
        }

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
      if (
        mounted.current &&
        !accessRevokedRef.current
      ) {
        setError("Unable to load older messages.");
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
    handleModerationFailure,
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
        !mounted.current ||
        accessRevokedRef.current ||
        sendLock.current ||
        mutationLock.current ||
        message.channelId !== channelId
      ) {
        return false;
      }

      sendLock.current = true;

      mutationLock.current = true;

      mutationVersion.current++;

      setSending(true);

      setError(null);

      setModeration(null);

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

        if (
          !mounted.current ||
          accessRevokedRef.current
        ) {
          return false;
        }

        // ===============================
        // FAILED MESSAGE
        // ===============================

        if (!result.success) {
          // AutoMod rejected messages cannot
          // be retried through the interface.

          if (handleModerationFailure(result)) {
            setPending((current) =>
              current.filter(
                (item) =>
                  item.clientMessageId !==
                  message.clientMessageId
              )
            );

            return false;
          }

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

        // ===============================
        // SUCCESSFUL MESSAGE
        // ===============================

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
        if (
          mounted.current &&
          !accessRevokedRef.current
        ) {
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

        mutationLock.current = false;

        if (mounted.current) {
          setSending(false);
        }
      }
    },
    [
      channelId,
      handleModerationFailure,
    ]
  );

  // =======================================
  // SEND MESSAGE
  // =======================================

  const send = useCallback(
    async (
      content: string,
      replyToId: string | null,
      slowModeSeconds: number
    ): Promise<boolean> => {
      const trimmed = content.trim();

      if (
        !trimmed ||
        accessRevokedRef.current ||
        sendLock.current ||
        mutationLock.current ||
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
      if (
        accessRevokedRef.current ||
        mutationLock.current ||
        Date.now() < slowModeUntil
      ) {
        return;
      }

      const message = pending.find(
        (item) =>
          item.clientMessageId ===
          clientMessageId
      );

      if (
        !message ||
        message.status !== "failed"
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

  // =======================================
  // DISCARD FAILED MESSAGE
  // =======================================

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
      if (
        !mounted.current ||
        accessRevokedRef.current ||
        mutationLock.current ||
        !content.trim()
      ) {
        return false;
      }

      mutationLock.current = true;

      mutationVersion.current++;

      setError(null);

      setModeration(null);

      try {
        const result = await editMessage({
          messageId,
          content,
        });

        if (
          !mounted.current ||
          accessRevokedRef.current
        ) {
          return false;
        }

        if (!result.success) {
          if (!handleModerationFailure(result)) {
            setError(result.error);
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

        setError(null);

        return true;
      } catch {
        if (
          mounted.current &&
          !accessRevokedRef.current
        ) {
          setError(
            "Unable to edit your message."
          );
        }

        return false;
      } finally {
        mutationLock.current = false;
      }
    },
    [handleModerationFailure]
  );

  // =======================================
  // DELETE MESSAGE
  // =======================================

  const remove = useCallback(
    async (messageId: string) => {
      if (
        !mounted.current ||
        accessRevokedRef.current ||
        mutationLock.current
      ) {
        return;
      }

      mutationLock.current = true;

      mutationVersion.current++;

      try {
        const result =
          await deleteMessage(messageId);

        if (
          !mounted.current ||
          accessRevokedRef.current
        ) {
          return;
        }

        if (!result.success) {
          if (!handleModerationFailure(result)) {
            setError(result.error);
          }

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
        if (
          mounted.current &&
          !accessRevokedRef.current
        ) {
          setError(
            "Unable to delete your message."
          );
        }
      } finally {
        mutationLock.current = false;
      }
    },
    [handleModerationFailure]
  );

  // =======================================
  // REACTION UPDATES
  // =======================================

  const updateMessage = useCallback(
    (message: CommunityMessage) => {
      if (
        !mounted.current ||
        accessRevokedRef.current ||
        message.channelId !== channelId
      ) {
        return;
      }

      mutationVersion.current++;

      setMessages((current) =>
        current.map((existing) => {
          if (existing.id !== message.id) {
            return existing;
          }

          // Never restore a deleted message
          // from a stale reaction response.

          if (
            existing.deleted &&
            !message.deleted
          ) {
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

  // =======================================
  // CLEAR ERRORS
  // =======================================

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const clearModeration = useCallback(() => {
    if (!accessRevokedRef.current) {
      setModeration(null);
    }
  }, []);

  // =======================================
  // RETURN
  // =======================================

  return {
    messages,

    pagination,

    pending,

    error,

    moderation,

    accessRevoked,

    sending,

    refreshing,

    loadingOlder,

    slowModeUntil,

    refresh,

    loadOlder,

    send,

    retry,

    discard,

    edit,

    remove,

    updateMessage,

    setError,

    clearError,

    clearModeration,
  };
}

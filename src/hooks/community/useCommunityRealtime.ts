
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { createClient } from "@/lib/supabase/client";

import type {
  CommunityConnectionStatus,
} from "@/types/community";

interface RealtimeOptions {
  channelId: string | null;
  enabled?: boolean;
  onChange: () => void;
}

export function useCommunityRealtime({
  channelId,
  enabled = true,
  onChange,
}: RealtimeOptions) {
  const [supabase] = useState(
    () => createClient()
  );

  const [status, setStatus] =
    useState<CommunityConnectionStatus>(
      "connecting"
    );

  const callbackRef = useRef(onChange);

  useEffect(() => {
    callbackRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!channelId || !enabled) {
      return;
    }

    let disposed = false;
    let connectedBefore = false;

    let subscription:
      ReturnType<typeof supabase.channel>
      | null = null;

    let debounceTimer:
      ReturnType<typeof setTimeout>
      | undefined;

    let lastRefresh = 0;

    function refresh() {
      if (disposed) return;

      clearTimeout(debounceTimer);

      const delay = Math.max(
        300,
        2000 - (Date.now() - lastRefresh)
      );

      debounceTimer = setTimeout(() => {
        if (disposed) return;

        lastRefresh = Date.now();

        callbackRef.current();
      }, delay);
    }

    async function connect() {
      setStatus("connecting");

      try {
        await supabase.realtime.setAuth();

        if (disposed) return;

        subscription = supabase.channel(
          `trackd:community:channel:${channelId}`,
          {
            config: {
              private: true,
            },
          }
        );

        subscription
          .on(
            "broadcast",
            {
              event: "messages.changed",
            },
            refresh
          )
          .subscribe((state, error) => {
            if (disposed) return;

            switch (state) {
              case "SUBSCRIBED":
                connectedBefore = true;
                setStatus("connected");
                refresh();
                break;

              case "TIMED_OUT":
              case "CHANNEL_ERROR":
                setStatus(
                  connectedBefore
                    ? "reconnecting"
                    : "error"
                );

                if (error) {
                  console.error(
                    "[COMMUNITY] Realtime:",
                    error
                  );
                }

                break;

              case "CLOSED":
                setStatus("disconnected");
                break;
            }
          });
      } catch (error) {
        if (disposed) return;

        console.error(
          "[COMMUNITY] Connection failed:",
          error
        );

        setStatus("error");
      }
    }

    function handleVisibility() {
      if (
        document.visibilityState === "visible"
      ) {
        refresh();
      }
    }

    function handleOnline() {
      setStatus("reconnecting");
      refresh();
    }

    function handleOffline() {
      setStatus("disconnected");
    }

    const reconciliationTimer = setInterval(
      () => {
        if (
          document.visibilityState === "visible"
        ) {
          refresh();
        }
      },
      15000
    );

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    window.addEventListener(
      "online",
      handleOnline
    );

    window.addEventListener(
      "offline",
      handleOffline
    );

    void connect();

    return () => {
      disposed = true;

      clearTimeout(debounceTimer);

      clearInterval(reconciliationTimer);

      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );

      window.removeEventListener(
        "online",
        handleOnline
      );

      window.removeEventListener(
        "offline",
        handleOffline
      );

      if (subscription) {
        void supabase.removeChannel(
          subscription
        );
      }
    };
  }, [
    channelId,
    enabled,
    supabase,
  ]);

  return !channelId || !enabled
    ? "disconnected"
    : status;
}

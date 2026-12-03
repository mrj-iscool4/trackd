"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import Link from "next/link";

import {
  Bell,
  ArrowRight,
} from "lucide-react";

import NotificationIcon from "./NotificationIcon";

import type {
  NotificationData,
} from "@/types/notification";

export default function NotificationBell() {
  const containerRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);

  const [data, setData] =
    useState<NotificationData | null>(null);

  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let loading = false;

    const controller = new AbortController();

    async function refresh() {
      if (loading || !active) return;

      loading = true;

      try {
        const response = await fetch(
          "/api/notifications",
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        if (response.status === 401) {
          if (active) setData(null);
          return;
        }

        if (!response.ok) {
          throw new Error("Request failed");
        }

        const result = await response.json();

        if (active) {
          setData(result);
          setFailed(false);
        }
      } catch {
        if (active) setFailed(true);
      } finally {
        loading = false;
      }
    }

    function refreshVisible() {
      if (document.visibilityState === "visible") {
        void refresh();
      }
    }

    void refresh();

    const interval = window.setInterval(
      refreshVisible,
      30000
    );

    window.addEventListener("focus", refreshVisible);

    document.addEventListener(
      "visibilitychange",
      refreshVisible
    );

    window.addEventListener(
      "trackd:notifications-updated",
      refreshVisible
    );

    return () => {
      active = false;

      controller.abort();

      window.clearInterval(interval);

      window.removeEventListener(
        "focus",
        refreshVisible
      );

      document.removeEventListener(
        "visibilitychange",
        refreshVisible
      );

      window.removeEventListener(
        "trackd:notifications-updated",
        refreshVisible
      );
    };
  }, []);

  useEffect(() => {
    function handleOutside(event: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("keydown", handleKey);

    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const unread = data?.unreadCount ?? 0;

  return (
    <div ref={containerRef} className="relative">

      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={`Notifications, ${unread} unread`}
        aria-expanded={open}
        className="relative flex size-10 items-center justify-center rounded-lg text-muted transition hover:bg-surface-hover hover:text-foreground"
      >

        <Bell size={21} />

        {unread > 0 && (

          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-background">

            {unread > 99 ? "99+" : unread}

          </span>

        )}

      </button>

      {open && (

        <div className="absolute right-0 top-12 z-50 w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-xl border border-border bg-surface shadow-xl">

          <header className="flex items-center justify-between border-b border-border p-4">

            <h2 className="text-sm font-semibold">
              Notifications
            </h2>

            <span className="text-xs text-primary">
              {unread} unread
            </span>

          </header>

          <div className="max-h-96 overflow-y-auto divide-y divide-border">

            {failed && !data ? (

              <p className="p-5 text-sm text-muted">
                Unable to load notifications.
              </p>

            ) : !data ? (

              <p className="p-5 text-sm text-muted">
                Loading...
              </p>

            ) : data.notifications.length === 0 ? (

              <p className="p-8 text-center text-sm text-muted">
                You’re all caught up.
              </p>

            ) : (

              data.notifications.map((notification) => (

                <Link
                  key={notification.id}
                  href="/notifications"
                  onClick={() => setOpen(false)}
                  className="flex gap-3 p-4 hover:bg-surface-hover"
                >

                  <NotificationIcon
                    category={notification.category}
                  />

                  <div className="min-w-0 flex-1">

                    <p className="text-xs font-semibold">
                      {notification.title}
                    </p>

                    <p className="mt-1 line-clamp-2 break-words text-xs text-muted">
                      {notification.message}
                    </p>

                  </div>

                  {!notification.readAt && (
                    <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
                  )}

                </Link>

              ))

            )}

          </div>

          <Link
            href="/notifications"
            onClick={() => setOpen(false)}
            className="flex items-center justify-center gap-2 border-t border-border p-4 text-xs font-medium text-primary hover:bg-surface-hover"
          >
            View all notifications
            <ArrowRight size={14} />
          </Link>

        </div>

      )}

    </div>
  );
}

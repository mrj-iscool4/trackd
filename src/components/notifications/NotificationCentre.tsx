"use client";

import { useState, useTransition } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Bell,
  CheckCheck,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";

import NotificationIcon from "./NotificationIcon";

import {
  markNotificationRead,
  markAllNotificationsRead,
} from "@/app/notifications/actions";

import type {
  NotificationData,
} from "@/types/notification";

export default function NotificationCentre({
  data,
  unreadOnly,
}: {
  data: NotificationData;
  unreadOnly: boolean;
}) {
  const router = useRouter();

  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState("");

  const page = Math.floor(data.offset / data.limit) + 1;

  const pages = Math.max(
    1,
    Math.ceil(data.totalCount / data.limit)
  );

  function getUrl(nextPage: number) {
    return `/notifications?filter=${
      unreadOnly ? "unread" : "all"
    }&page=${nextPage}`;
  }

  function markRead(id?: string) {
    setFeedback("");

    startTransition(async () => {
      try {
        const result = id
          ? await markNotificationRead(id)
          : await markAllNotificationsRead();

        if (!result.success) {
          setFeedback(result.message);
          return;
        }

        router.refresh();

        window.dispatchEvent(
          new Event("trackd:notifications-updated")
        );
      } catch {
        setFeedback("Unable to update notifications.");
      }
    });
  }

  return (
    <div className="space-y-5">

      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold">
            Notifications
          </h1>

          <p className="mt-1 text-sm text-muted">
            {data.unreadCount} unread notifications
          </p>
        </div>

        <button
          onClick={() => markRead()}
          disabled={pending || data.unreadCount === 0}
          className="flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-primary disabled:opacity-40"
        >
          {pending ? (
            <LoaderCircle size={16} className="animate-spin" />
          ) : (
            <CheckCheck size={16} />
          )}

          Mark all as read
        </button>

      </header>

      <nav className="flex gap-2">

        {[
          { label: "All", value: false },
          { label: "Unread", value: true },
        ].map((filter) => (

          <Link
            key={filter.label}
            href={`/notifications?filter=${
              filter.value ? "unread" : "all"
            }`}
            className={`rounded-lg px-4 py-2 text-sm ${
              unreadOnly === filter.value
                ? "bg-primary-muted text-primary"
                : "bg-surface text-muted"
            }`}
          >
            {filter.label}
          </Link>

        ))}

      </nav>

      {feedback && (
        <p role="alert" className="text-sm text-red-400">
          {feedback}
        </p>
      )}

      {data.notifications.length === 0 ? (

        <section className="rounded-xl border border-dashed border-border p-12 text-center">

          <Bell
            size={34}
            className="mx-auto text-subtle"
          />

          <h2 className="mt-4 font-semibold">
            You’re all caught up
          </h2>

          <p className="mt-2 text-sm text-muted">
            New notifications will appear here.
          </p>

        </section>

      ) : (

        <div className="overflow-hidden rounded-xl border border-border bg-surface divide-y divide-border">

          {data.notifications.map((notification) => (

            <article
              key={notification.id}
              className={`flex items-start gap-3 p-4 sm:p-5 ${
                !notification.readAt
                  ? "bg-primary/5"
                  : ""
              }`}
            >

              <NotificationIcon
                category={notification.category}
              />

              <div className="min-w-0 flex-1">

                <div className="flex flex-wrap items-center gap-2">

                  <h3 className="text-sm font-semibold">
                    {notification.title}
                  </h3>

                  {notification.priority !== "normal" && (
                    <span className={`text-[10px] font-semibold uppercase ${
                      notification.priority === "urgent"
                        ? "text-red-400"
                        : "text-amber-400"
                    }`}>
                      {notification.priority}
                    </span>
                  )}

                </div>

                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted">
                  {notification.message}
                </p>

                <p className="mt-3 text-[11px] text-subtle">

                  {notification.source === "admin"
                    ? "Trackd Administration"
                    : "Trackd"}

                  {" · "}

                  {new Intl.DateTimeFormat("en-GB", {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "UTC",
                  }).format(
                    new Date(notification.deliveredAt)
                  )}

                  {" UTC"}

                </p>

                <div className="mt-3 flex flex-wrap items-center gap-4">

                  {!notification.readAt && (

                    <button
                      disabled={pending}
                      onClick={() => markRead(notification.id)}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Mark as read
                    </button>

                  )}

                  {notification.actionUrl && (

                    <Link
                      href={notification.actionUrl}
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary"
                    >
                      View details
                      <ArrowRight size={13} />
                    </Link>

                  )}

                </div>

              </div>

              {!notification.readAt && (
                <div className="mt-2 size-2 shrink-0 rounded-full bg-primary" />
              )}

            </article>

          ))}

        </div>

      )}

      {pages > 1 && (

        <div className="flex items-center justify-between text-sm">

          <span className="text-muted">
            Page {page} of {pages}
          </span>

          <div className="flex gap-3">

            {page > 1 && (
              <Link href={getUrl(page - 1)}>
                Previous
              </Link>
            )}

            {page < pages && (
              <Link href={getUrl(page + 1)}>
                Next
              </Link>
            )}

          </div>

        </div>

      )}

    </div>
  );
}

"use client";

import {
  useRef,
  useState,
  useTransition,
} from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Megaphone,
  Send,
  Clock,
  Eye,
  LoaderCircle,
  CircleAlert,
  Plus,
} from "lucide-react";

import NotificationIcon from
  "@/components/notifications/NotificationIcon";

import {
  sendNotification,
  retractNotification,
  type SendNotificationInput,
} from "@/app/staff/notifications/actions";

import type {
  AdminNotification,
  NotificationActionResult,
} from "@/types/notification";

type NotificationDraft = Omit<SendNotificationInput, "requestId">;

const EMPTY_FORM: NotificationDraft = {
  title: "",
  message: "",
  category: "announcement",
  priority: "normal",
  audience: "all",
  username: "",
  deliverAt: null,
  actionUrl: null,
};

const FIELD =
  "w-full rounded-lg border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary";

export default function NotificationManagement({
  notifications,
  page,
}: {
  notifications: AdminNotification[];
  page: number;
}) {
  const router = useRouter();

  const [pending, startTransition] = useTransition();

  const [showCreate, setShowCreate] = useState(false);
  const [preview, setPreview] = useState(false);

  const [form, setForm] =
    useState<NotificationDraft>(EMPTY_FORM);

  const submissionRef = useRef<SendNotificationInput | null>(null);
  const inFlightRef = useRef(false);
  const [hasSubmission, setHasSubmission] = useState(false);

  const [schedule, setSchedule] = useState(false);
  const [delivery, setDelivery] = useState("");

  const [confirmed, setConfirmed] = useState(false);

  const [retractId, setRetractId] =
    useState<string | null>(null);

  const [feedback, setFeedback] =
    useState<NotificationActionResult | null>(null);

  function update<K extends keyof NotificationDraft>(
    key: K,
    value: NotificationDraft[K]
  ) {
    if (submissionRef.current || inFlightRef.current) return;
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));

    setConfirmed(false);
  }

  function discardSubmission() {
    if (inFlightRef.current || !submissionRef.current) return;

    if (!window.confirm(
      "The previous request may already have created a notification. Check notification history before sending a new request. Unlock this draft and discard the previous request ID?"
    )) return;

    submissionRef.current = null;
    setHasSubmission(false);
    setConfirmed(false);
    setFeedback(null);
  }

  function submit() {
    if (inFlightRef.current || pending) return;

    let payload = submissionRef.current;

    if (!payload) {
      if (!confirmed) return;

      let deliverAt: string | null = null;

      if (schedule) {
        const timestamp = Date.parse(`${delivery}:00Z`);
        const now = Date.now();

        if (
          !Number.isFinite(timestamp) ||
          timestamp <= now ||
          timestamp > now + 365 * 24 * 60 * 60 * 1000
        ) {
          setFeedback({
            success: false,
            message: "Select a future UTC delivery time within 365 days.",
          });
          return;
        }

        deliverAt = new Date(timestamp).toISOString();
      }

      if (!form.title.trim() || !form.message.trim()) {
        setFeedback({
          success: false,
          message: "Enter a notification title and message.",
        });
        return;
      }

      if (
        form.audience === "player" &&
        !/^[a-z0-9_]{3,32}$/.test((form.username ?? "").trim().toLowerCase())
      ) {
        setFeedback({
          success: false,
          message: "Enter a valid player username.",
        });
        return;
      }

      try {
        payload = {
          ...form,
          title: form.title.trim(),
          message: form.message.trim(),
          username: form.audience === "player"
            ? (form.username ?? "").trim().toLowerCase()
            : undefined,
          deliverAt,
          requestId: crypto.randomUUID(),
        };
      } catch {
        setFeedback({
          success: false,
          message: "Unable to generate a secure request ID. Open Trackd using HTTPS.",
        });
        return;
      }

      submissionRef.current = payload;
      setHasSubmission(true);
    }

    // Freeze the exact payload before starting the asynchronous request.
    // The ref also blocks double clicks before React renders pending state.
    const submitted = payload;
    inFlightRef.current = true;
    setFeedback(null);

    startTransition(async () => {
      try {
        const result = await sendNotification(submitted);

        setFeedback(result);

        if (result.success) {
          submissionRef.current = null;
          setHasSubmission(false);
          setForm(EMPTY_FORM);
          setShowCreate(false);
          setPreview(false);
          setConfirmed(false);
          setSchedule(false);
          setDelivery("");

          router.refresh();

          window.dispatchEvent(
            new Event("trackd:notifications-updated")
          );
        }
      } catch {
        setFeedback({
          success: false,
          message: "Unable to confirm notification delivery. Retry the same request or check notification history.",
        });
      } finally {
        inFlightRef.current = false;
      }
    });
  }

  function retract(id: string) {
    if (inFlightRef.current || pending) return;
    inFlightRef.current = true;

    startTransition(async () => {
      try {
        const result = await retractNotification(id);

        setFeedback(result);
        setRetractId(null);

        if (result.success) {
          router.refresh();

          window.dispatchEvent(
            new Event("trackd:notifications-updated")
          );
        }
      } catch {
        setFeedback({
          success: false,
          message: "Unable to retract notification.",
        });
      } finally {
        inFlightRef.current = false;
      }
    });
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold">
            Notification management
          </h1>

          <p className="mt-1 text-sm text-muted">
            Official Trackd announcements and service updates.
          </p>
        </div>

        <button
          disabled={pending}
          onClick={() => setShowCreate(!showCreate)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-background"
        >
          <Plus size={17} />
          Create notification
        </button>

      </header>

      {feedback && (

        <div
          role="status"
          className={`rounded-lg border p-4 text-sm ${
            feedback.success
              ? "border-primary/20 bg-primary-muted text-primary"
              : "border-red-500/20 bg-red-500/5 text-red-400"
          }`}
        >
          {feedback.message}
        </div>

      )}

      <div className="grid grid-cols-3 gap-3">

        {[
          {
            label: "Sent",
            status: "sent",
            icon: Send,
          },
          {
            label: "Scheduled",
            status: "scheduled",
            icon: Clock,
          },
          {
            label: "Retracted",
            status: "retracted",
            icon: CircleAlert,
          },
        ].map((stat) => {

          const Icon = stat.icon;

          return (
            <article
              key={stat.label}
              className="rounded-xl border border-border bg-surface p-4"
            >

              <Icon size={19} className="text-primary" />

              <p className="mt-3 text-xs text-muted">
                {stat.label} on this page
              </p>

              <p className="mt-2 text-2xl font-semibold">
                {notifications.filter(
                  (item) => item.status === stat.status
                ).length}
              </p>

            </article>
          );
        })}

      </div>

      {showCreate && (

        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
          className="space-y-5 rounded-xl border border-border bg-surface p-5"
        >

          <div className="flex items-center gap-2">

            <Megaphone size={20} className="text-primary" />

            <h2 className="font-semibold">
              Compose notification
            </h2>

          </div>

          <fieldset disabled={pending || hasSubmission} className="space-y-5">

            <label className="block space-y-2">

              <span className="text-xs text-muted">
                Title
              </span>

              <input
                className={FIELD}
                required
                maxLength={100}
                value={form.title}
                onChange={(event) =>
                  update("title", event.target.value)
                }
                placeholder="Notification title"
              />

            </label>

            <label className="block space-y-2">

              <span className="text-xs text-muted">
                Message
              </span>

              <textarea
                className={`${FIELD} resize-y`}
                required
                maxLength={2000}
                rows={5}
                value={form.message}
                onChange={(event) =>
                  update("message", event.target.value)
                }
                placeholder="Enter an official announcement..."
              />

              <span className="block text-right text-[11px] text-subtle">
                {form.message.length}/2000
              </span>

            </label>

            <div className="grid gap-4 sm:grid-cols-2">

              <label className="space-y-2">

                <span className="text-xs text-muted">
                  Category
                </span>

                <select
                  className={FIELD}
                  value={form.category}
                  onChange={(event) =>
                    update(
                      "category",
                      event.target.value as SendNotificationInput["category"]
                    )
                  }
                >
                  <option value="announcement">Announcement</option>
                  <option value="information">Information</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="warning">Warning</option>
                  <option value="update">Update</option>
                  <option value="event">Event</option>
                </select>

              </label>

              <label className="space-y-2">

                <span className="text-xs text-muted">
                  Priority
                </span>

                <select
                  className={FIELD}
                  value={form.priority}
                  onChange={(event) =>
                    update(
                      "priority",
                      event.target.value as SendNotificationInput["priority"]
                    )
                  }
                >
                  <option value="normal">Normal</option>
                  <option value="important">Important</option>
                  <option value="urgent">Urgent</option>
                </select>

              </label>

            </div>

            <label className="block space-y-2">

              <span className="text-xs text-muted">
                Recipients
              </span>

              <select
                className={FIELD}
                value={form.audience}
                onChange={(event) =>
                  update(
                    "audience",
                    event.target.value as SendNotificationInput["audience"]
                  )
                }
              >
                <option value="all">All players</option>
                <option value="player">Specific player</option>
                <option value="verified">Verified players</option>
                <option value="staff">Staff members</option>
              </select>

            </label>

            {form.audience === "player" && (

              <label className="block space-y-2">

                <span className="text-xs text-muted">
                  Player username
                </span>

                <input
                  className={FIELD}
                  required
                  pattern="[a-zA-Z0-9_]{3,32}"
                  value={form.username ?? ""}
                  onChange={(event) =>
                    update("username", event.target.value)
                  }
                  placeholder="username"
                />

              </label>

            )}

            <label className="block space-y-2">

              <span className="text-xs text-muted">
                Optional action link
              </span>

              <select
                className={FIELD}
                value={form.actionUrl ?? ""}
onChange={(event) => {
  const value = event.target.value;

  update(
    "actionUrl",
    value === ""
      ? null
      : (value as SendNotificationInput["actionUrl"])
  );
}}
              >

                <option value="">No link</option>
                <option value="/">Home</option>
                <option value="/play">Daily challenges</option>
                <option value="/leaderboards">Leaderboards</option>
                <option value="/seasons">Seasons</option>
                <option value="/hall-of-fame">Hall of Fame</option>
                <option value="/account/titles">Titles</option>
                <option value="/notifications">Notifications</option>

              </select>

            </label>

            <label className="block space-y-2">

              <span className="text-xs text-muted">
                Delivery
              </span>

              <select
                className={FIELD}
                value={schedule ? "scheduled" : "now"}
                onChange={(event) => {
                  setSchedule(
                    event.target.value === "scheduled"
                  );

                  setConfirmed(false);
                }}
              >

                <option value="now">Send immediately</option>

                <option value="scheduled">
                  Schedule for later
                </option>

              </select>

            </label>

            {schedule && (

              <label className="block space-y-2">

                <span className="text-xs text-muted">
                  Delivery date and time (UTC)
                </span>

                <input
                  type="datetime-local"
                  required
                  step={60}
                  value={delivery}
                  className={FIELD}
                  onChange={(event) => {
                    setDelivery(event.target.value);
                    setConfirmed(false);
                  }}
                />

              </label>

            )}

            <button
              type="button"
              onClick={() => setPreview(!preview)}
              className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm"
            >
              <Eye size={16} />
              {preview ? "Hide preview" : "Preview notification"}
            </button>

            {preview && (

              <article className="flex gap-3 rounded-xl border border-border bg-background p-4">

                <NotificationIcon category={form.category} />

                <div className="min-w-0">

                  <h3 className="text-sm font-semibold">
                    {form.title || "Notification title"}
                  </h3>

                  {form.priority !== "normal" && (
                    <span className="text-[10px] uppercase text-amber-400">
                      {form.priority}
                    </span>
                  )}

                  <p className="mt-2 whitespace-pre-wrap break-words text-sm text-muted">
                    {form.message || "Notification message"}
                  </p>

                  <p className="mt-3 text-xs text-subtle">
                    Trackd Administration
                  </p>

                </div>

              </article>

            )}

            <label className="flex items-start gap-3 rounded-lg border border-border bg-background p-4">

              <input
                type="checkbox"
                checked={confirmed}
                onChange={(event) =>
                  setConfirmed(event.target.checked)
                }
                className="mt-0.5 size-4 accent-primary"
              />

              <span className="text-xs leading-relaxed text-muted">

                I confirm that this official notification
                is accurate and should be delivered to
                the selected recipients.

              </span>

            </label>

          </fieldset>

          {hasSubmission && (
            <div className="space-y-3 rounded-lg border border-border bg-background p-4">
              <p className="text-xs leading-relaxed text-muted">
                This submission is locked so retries use the same request ID
                and original notification details. If the previous attempt
                may have succeeded, check notification history before
                starting a different request.
              </p>
              <button
                type="button"
                disabled={pending}
                onClick={discardSubmission}
                className="text-xs text-amber-400 hover:underline disabled:opacity-40"
              >
                Unlock draft and discard request ID
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={pending || (!confirmed && !hasSubmission)}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-background disabled:opacity-40"
          >

            {pending ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : schedule ? (
              <Clock size={17} />
            ) : (
              <Send size={17} />
            )}

            {pending
              ? "Processing..."
              : hasSubmission
                ? "Retry same request"
                : schedule
                  ? "Schedule notification"
                  : "Send notification"}

          </button>

        </form>

      )}

      <section className="space-y-3">

        <h2 className="font-semibold">
          Notification history
        </h2>

        {notifications.length === 0 && (
          <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted">
            No announcements have been created.
          </div>
        )}

        {notifications.map((notification) => (

          <article
            key={notification.id}
            className="space-y-4 rounded-xl border border-border bg-surface p-5"
          >

            <div className="flex items-start gap-3">

              <NotificationIcon category={notification.category} />

              <div className="min-w-0 flex-1">

                <h3 className="text-sm font-semibold">
                  {notification.title}
                </h3>

                <p className="mt-1 text-xs text-muted">
                  Sent by @{notification.createdBy}
                </p>

                <p className="mt-1 text-xs capitalize text-subtle">
                  Audience: {notification.audience}
                </p>

              </div>

              <span className={`text-xs capitalize ${
                notification.status === "sent"
                  ? "text-primary"
                  : notification.status === "scheduled"
                    ? "text-amber-400"
                    : "text-red-400"
              }`}>
                {notification.status}
              </span>

            </div>

            <p className="whitespace-pre-wrap break-words text-sm text-muted">
              {notification.message}
            </p>

            <p className="text-xs text-subtle">
              Delivery:{" "}

              {new Intl.DateTimeFormat("en-GB", {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: "UTC",
              }).format(
                new Date(notification.deliveredAt)
              )}

              {" UTC"}
            </p>

            <div className="grid grid-cols-3 gap-3">

              {[
                ["Recipients", notification.recipients],
                ["Read", notification.readCount],
                ["Read rate", `${notification.readRate}%`],
              ].map(([label, value]) => (

                <div
                  key={label}
                  className="rounded-lg bg-background p-3"
                >

                  <p className="text-xs text-muted">
                    {label}
                  </p>

                  <p className="mt-2 font-semibold">
                    {value}
                  </p>

                </div>

              ))}

            </div>

            <div className="h-1.5 overflow-hidden rounded-full bg-border">

              <div
                className="h-full rounded-full bg-primary"
                style={{
                  width: `${Math.min(
                    100,
                    notification.readRate
                  )}%`,
                }}
              />

            </div>

            {notification.status !== "retracted" && (

              <div className="flex flex-wrap justify-end gap-3">

                {retractId === notification.id ? (

                  <>
                    <button
                      disabled={pending}
                      onClick={() => setRetractId(null)}
                      className="text-xs text-muted"
                    >
                      Cancel
                    </button>

                    <button
                      disabled={pending}
                      onClick={() => retract(notification.id)}
                      className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-400"
                    >
                      Confirm retraction
                    </button>
                  </>

                ) : (

                  <button
                    disabled={pending}
                    onClick={() =>
                      setRetractId(notification.id)
                    }
                    className="text-xs text-red-400 hover:underline"
                  >
                    {notification.status === "scheduled"
                      ? "Cancel scheduled notification"
                      : "Retract notification"}
                  </button>

                )}

              </div>

            )}

          </article>

        ))}

      </section>

      <div className="flex items-center justify-between text-xs text-muted">

        <span>Page {page}</span>

        <div className="flex gap-4">

          {page > 1 && (
            <Link href={`/staff/notifications?page=${page - 1}`}>
              Previous
            </Link>
          )}

          {notifications.length === 50 && (
            <Link href={`/staff/notifications?page=${page + 1}`}>
              Next
            </Link>
          )}

        </div>

      </div>

    </div>
  );
}
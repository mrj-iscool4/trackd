"use client";

import {
  useState,
  useTransition,
} from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  CalendarDays,
  CalendarCheck,
  CircleCheck,
  CircleAlert,
  CircleX,
  Clock,
  RefreshCw,
  LoaderCircle,
  FileClock,
  Minus,
  History,
  ArrowRight,
  ChartNoAxesCombined,
  Zap,
} from "lucide-react";

import {
  DIFFICULTY_LIST,
} from "@/config/difficulties";

import {
  SCHEDULER_CONFIG,
} from "@/config/scheduler";

import TrackArtwork from
  "@/components/music/TrackArtwork";

import {
  generateChallenges,
  bulkPublishChallenges,
} from "@/app/admin/scheduler/actions";

import type {
  SchedulerOverview,
  SchedulerActionResponse,
} from "@/types/scheduler";

interface SchedulerDashboardProps {
  overview: SchedulerOverview;
}

// ─────────────────────────────────────
// DATE UTILITIES
// ─────────────────────────────────────

function addDays(date: string, days: number) {
  const result = new Date(
    `${date}T00:00:00Z`
  );

  result.setUTCDate(
    result.getUTCDate() + days
  );

  return result.toISOString().slice(0, 10);
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(
    new Date(`${date}T00:00:00Z`)
  );
}

function formatTimestamp(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(value));
}

// ─────────────────────────────────────
// RUN STATUS
// ─────────────────────────────────────

const RUN_STATUS = {
  completed: {
    label: "Completed",
    icon: CircleCheck,
    color: "text-primary",
  },

  partial: {
    label: "Partially completed",
    icon: CircleAlert,
    color: "text-amber-400",
  },

  failed: {
    label: "Failed",
    icon: CircleX,
    color: "text-red-400",
  },

  running: {
    label: "Running",
    icon: LoaderCircle,
    color: "text-blue-400",
  },
};

// ─────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────

export default function SchedulerDashboard({
  overview,
}: SchedulerDashboardProps) {

  const router = useRouter();

  const [selectedDate, setSelectedDate] =
    useState(overview.today);

  const [pending, startTransition] =
    useTransition();

  const [activeAction, setActiveAction] =
    useState<"generate" | "publish" | null>(
      null
    );

  const [feedback, setFeedback] =
    useState<SchedulerActionResponse | null>(
      null
    );

  const [confirmPublish, setConfirmPublish] =
    useState(false);

  const [expandedRun, setExpandedRun] =
    useState<string | null>(null);

  const dates = Array.from(
    { length: 7 },
    (_, index) => addDays(overview.today, index)
  );

  const activeDate = dates.includes(selectedDate)
    ? selectedDate
    : overview.today;

  const selectedChallenges =
    overview.schedule.filter(
      (challenge) =>
        challenge.date === activeDate
    );

  const selectedDrafts =
    selectedChallenges.filter(
      (challenge) => !challenge.published
    ).length;

  const selectedPublished =
    selectedChallenges.filter(
      (challenge) => challenge.published
    ).length;

  const coverage = Math.min(
    100,
    Math.round(
      overview.scheduled / 42 * 100
    )
  );

  const latestRun = overview.runs[0];

  // ───────────────────────────────────
  // ACTION HANDLER
  // ───────────────────────────────────

  function executeAction(
    type: "generate" | "publish",
    action: () => Promise<SchedulerActionResponse>
  ) {
    if (pending) return;

    setFeedback(null);
    setActiveAction(type);

    startTransition(async () => {
      try {
        const result = await action();

        setFeedback(result);

        router.refresh();

      } catch {
        setFeedback({
          success: false,
          error: "Unable to complete the request.",
        });
      } finally {
        setActiveAction(null);
        setConfirmPublish(false);
      }
    });
  }

  function handleGenerate() {
    executeAction(
      "generate",
      generateChallenges
    );
  }

  function handlePublish(publish: boolean) {
    executeAction(
      "publish",

      () => bulkPublishChallenges(
        activeDate,
        publish
      )
    );
  }

  // ───────────────────────────────────
  // STATISTICS
  // ───────────────────────────────────

  const statistics = [
    {
      label: "Scheduled",
      value: `${overview.scheduled}/42`,
      icon: CalendarCheck,
      color: "text-foreground",
    },
    {
      label: "Published",
      value: overview.published,
      icon: CircleCheck,
      color: "text-primary",
    },
    {
      label: "Drafts",
      value: overview.drafts,
      icon: FileClock,
      color: "text-amber-400",
    },
    {
      label: "Coverage",
      value: `${coverage}%`,
      icon: ChartNoAxesCombined,
      color: "text-primary",
    },
  ];

  return (
    <div className="space-y-7">

      {/* HEADER */}

      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Automatic scheduler
          </h2>

          <p className="mt-1 text-sm text-muted">
            Manage automatic daily challenge generation.
          </p>
        </div>

        <button
          type="button"
          disabled={pending}
          onClick={handleGenerate}
          className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-background transition hover:bg-primary-hover disabled:opacity-50"
        >
          {pending && activeAction === "generate" ? (
            <LoaderCircle
              size={17}
              className="animate-spin"
            />
          ) : (
            <RefreshCw size={17} />
          )}

          {pending && activeAction === "generate"
            ? "Generating..."
            : "Generate challenges"}
        </button>

      </header>

      {/* FEEDBACK */}

      {feedback && (
        <div
          role={feedback.success ? "status" : "alert"}
          className={`flex items-center gap-3 rounded-lg border p-4 text-sm ${
            feedback.success
              ? "border-primary/20 bg-primary-muted text-primary"
              : "border-red-500/20 bg-red-500/5 text-red-400"
          }`}
        >
          {feedback.success ? (
            <CircleCheck size={18} />
          ) : (
            <CircleAlert size={18} />
          )}

          {feedback.message ?? feedback.error}
        </div>
      )}

      {/* STATISTIC CARDS */}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">

        {statistics.map((statistic) => {
          const Icon = statistic.icon;

          return (
            <article
              key={statistic.label}
              className="rounded-xl border border-border bg-surface p-5"
            >
              <Icon
                size={21}
                className={statistic.color}
              />

              <p className="mt-4 text-xs text-muted">
                {statistic.label}
              </p>

              <p className={`mt-2 text-2xl font-semibold tabular-nums ${statistic.color}`}>
                {statistic.value}
              </p>
            </article>
          );
        })}

      </div>

      {/* SCHEDULER INFORMATION */}

      <section className="grid gap-4 rounded-xl border border-border bg-surface p-5 sm:grid-cols-2">

        <div className="flex items-center gap-3">

          <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary-muted text-primary">
            <Clock size={21} />
          </div>

          <div>
            <p className="text-xs text-muted">
              Configured schedule
            </p>

            <p className="mt-1 text-sm font-medium">
              Daily · 01:00 UTC
            </p>

            <p className="mt-1 text-[10px] text-subtle">
              Managed through Vercel
            </p>
          </div>

        </div>

        <div className="flex items-center gap-3">

          <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary-muted text-primary">
            <Zap size={21} />
          </div>

          <div>
            <p className="text-xs text-muted">
              Last generation
            </p>

            <p className="mt-1 text-sm font-medium">
              {latestRun
                ? formatTimestamp(latestRun.startedAt)
                : "Never"}
            </p>

            <p className="mt-1 text-[10px] text-subtle">
              {latestRun
                ? RUN_STATUS[latestRun.status].label
                : "No previous runs"}
            </p>
          </div>

        </div>

      </section>

      {/* SCHEDULE COVERAGE */}

      <section className="rounded-xl border border-border bg-surface p-5">

        <div className="mb-5 flex items-center justify-between">

          <div className="flex items-center gap-2">
            <CalendarDays
              size={18}
              className="text-primary"
            />

            <h3 className="text-sm font-semibold">
              Upcoming schedule
            </h3>
          </div>

          <span className="text-xs text-muted">
            {overview.missing} missing
          </span>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full min-w-[420px] border-separate border-spacing-1.5">

            <thead>
              <tr>
                <th className="text-left text-xs font-medium text-muted">
                  Date
                </th>

                {DIFFICULTY_LIST.map((difficulty) => (
                  <th
                    key={difficulty.id}
                    title={difficulty.name}
                    style={{ color: difficulty.color }}
                    className="pb-2 text-center text-xs font-semibold"
                  >
                    {{
                      easy: "E",
                      medium: "M",
                      hard: "H",
                      expert: "EX",
                      impossible: "I",
                      grandmaster: "GM",
                    }[difficulty.id]}
                  </th>
                ))}

              </tr>
            </thead>

            <tbody>

              {dates.map((date, index) => (
                <tr key={date}>

                  <td>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => {
                        setSelectedDate(date);
                        setConfirmPublish(false);
                      }}
                      className={`w-full rounded-md px-2 py-2 text-left text-xs ${
                        activeDate === date
                          ? "bg-primary-muted font-semibold text-primary"
                          : "text-muted hover:bg-surface-hover"
                      }`}
                    >
                      {index === 0
                        ? "Today"
                        : index === 1
                          ? "Tomorrow"
                          : formatDate(date)}
                    </button>
                  </td>

                  {DIFFICULTY_LIST.map((difficulty) => {
                    const challenge =
                      overview.schedule.find(
                        (item) =>
                          item.date === date &&
                          item.difficulty === difficulty.id
                      );

                    return (
                      <td key={difficulty.id}>

                        <button
                          type="button"
                          disabled={pending}
                          onClick={() => {
                            setSelectedDate(date);
                            setConfirmPublish(false);
                          }}

                          aria-label={`${date}, ${difficulty.name}: ${
                            challenge
                              ? challenge.published
                                ? "Published"
                                : "Draft"
                              : "Missing"
                          }`}

                          title={
                            challenge
                              ? `${challenge.track.title} — ${challenge.track.artist}`
                              : "Missing challenge"
                          }

                          className={`flex h-9 w-full min-w-9 items-center justify-center rounded-md border transition hover:brightness-125 ${
                            !challenge
                              ? "border-border bg-background text-subtle"
                              : challenge.published
                                ? "border-primary/10 bg-primary-muted text-primary"
                                : "border-amber-500/10 bg-amber-500/10 text-amber-400"
                          }`}
                        >

                          {!challenge ? (
                            <Minus size={16} />
                          ) : challenge.published ? (
                            <CircleCheck size={16} />
                          ) : (
                            <FileClock size={16} />
                          )}

                        </button>

                      </td>
                    );
                  })}

                </tr>
              ))}

            </tbody>

          </table>

        </div>

        {/* LEGEND */}

        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-border pt-4 text-xs text-muted">

          <div className="flex items-center gap-1.5">
            <CircleCheck
              size={14}
              className="text-primary"
            />
            Published
          </div>

          <div className="flex items-center gap-1.5">
            <FileClock
              size={14}
              className="text-amber-400"
            />
            Draft
          </div>

          <div className="flex items-center gap-1.5">
            <Minus
              size={14}
              className="text-subtle"
            />
            Missing
          </div>

        </div>

      </section>

      {/* SELECTED DAY */}

      <section className="overflow-hidden rounded-xl border border-border bg-surface">

        <div className="flex items-center justify-between gap-3 border-b border-border p-5">

          <div>
            <h3 className="text-sm font-semibold">
              {formatDate(activeDate)} challenges
            </h3>

            <p className="mt-1 text-xs text-muted">
              {selectedChallenges.length}/6 scheduled
            </p>
          </div>

          <Link
            href="/admin/challenges"
            className="flex items-center gap-1.5 text-xs text-primary hover:underline"
          >
            Edit schedule
            <ArrowRight size={14} />
          </Link>

        </div>

        {DIFFICULTY_LIST.map((difficulty) => {
          const Icon = difficulty.icon;

          const challenge =
            selectedChallenges.find(
              (item) =>
                item.difficulty === difficulty.id
            );

          return (
            <div
              key={difficulty.id}
              className="flex items-center gap-3 border-b border-border p-4"
            >

              <div
                className="flex size-10 shrink-0 items-center justify-center rounded-lg"
                style={{
                  color: difficulty.color,
                  backgroundColor:
                    `${difficulty.color}15`,
                }}
              >
                <Icon size={21} />
              </div>

              {challenge && (
                <TrackArtwork
                  src={challenge.track.artwork}
                  title={challenge.track.title}
                  size="sm"
                />
              )}

              <div className="min-w-0 flex-1">

                <p
                  style={{ color: difficulty.color }}
                  className="text-xs font-semibold"
                >
                  {difficulty.name}
                </p>

                <p className="mt-1 truncate text-sm font-medium">
                  {challenge?.track.title ??
                    "No track assigned"}

                  {challenge?.track.explicit && (
                    <span className="ml-2 rounded-sm bg-border px-1 text-[9px] font-bold text-muted">
                      E
                    </span>
                  )}
                </p>

                {challenge && (
                  <p className="mt-1 truncate text-xs text-muted">
                    {challenge.track.artist}
                  </p>
                )}

              </div>

              <div className="shrink-0 text-right">

                <p className={`text-xs ${
                  challenge?.published
                    ? "text-primary"
                    : challenge
                      ? "text-amber-400"
                      : "text-subtle"
                }`}>
                  {challenge
                    ? challenge.published
                      ? "Published"
                      : "Draft"
                    : "Missing"}
                </p>

                {challenge && (
                  <p className="mt-1 text-[10px] capitalize text-subtle">
                    {challenge.source}
                  </p>
                )}

              </div>

            </div>
          );
        })}

        {/* BULK CONTROLS */}

        <div className="space-y-3 p-5">

          {confirmPublish ? (
            <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">

              <p className="text-sm font-medium text-amber-400">
                Confirm development publication
              </p>

              <p className="mt-2 text-xs leading-relaxed text-muted">
                Publish eligible drafts for this date.
                Gameplay must remain Owner-only until
                public release requirements are met.
              </p>

              <div className="mt-4 flex gap-2">

                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    setConfirmPublish(false)
                  }
                  className="flex-1 rounded-lg border border-border px-3 py-2 text-sm text-muted"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    handlePublish(true)
                  }
                  className="flex-1 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-background disabled:opacity-40"
                >
                  {pending
                    ? "Publishing..."
                    : "Confirm"}
                </button>

              </div>

            </div>
          ) : (
            <div className="flex flex-wrap gap-3">

              <button
                type="button"
                disabled={
                  pending ||
                  selectedDrafts === 0
                }
                onClick={() =>
                  setConfirmPublish(true)
                }
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-background transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
              >
                <CircleCheck size={16} />
                Publish drafts ({selectedDrafts})
              </button>

              <button
                type="button"
                disabled={
                  pending ||
                  selectedPublished === 0 ||
                  activeDate === overview.today
                }
                onClick={() =>
                  handlePublish(false)
                }
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-border px-4 py-3 text-sm font-medium text-muted transition hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FileClock size={16} />
                Unpublish
              </button>

            </div>
          )}

          {activeDate === overview.today && (
            <p className="text-xs text-subtle">
              Today’s published challenges cannot
              be unpublished.
            </p>
          )}

        </div>

      </section>

      {/* CONFIGURATION */}

      <section className="rounded-xl border border-border bg-surface p-5">

        <h3 className="text-sm font-semibold">
          Scheduler configuration
        </h3>

        <div className="mt-4 divide-y divide-border">

          {[
            [
              "Music provider",
              "Deezer",
            ],
            [
              "Scheduling window",
              `${SCHEDULER_CONFIG.DAYS_AHEAD} days`,
            ],
            [
              "Repeat cooldown",
              `${SCHEDULER_CONFIG.REPEAT_COOLDOWN_DAYS} days`,
            ],
            [
              "Explicit songs",
              SCHEDULER_CONFIG.ALLOW_EXPLICIT
                ? "Allowed"
                : "Excluded",
            ],
            [
              "Preview availability",
              "Required",
            ],
            [
              "Automatic publishing",
              "Disabled",
            ],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex items-center justify-between gap-4 py-3 text-sm"
            >
              <span className="text-muted">
                {label}
              </span>

              <span className="font-medium">
                {value}
              </span>
            </div>
          ))}

        </div>

      </section>

      {/* GENERATION HISTORY */}

      <section>

        <div className="mb-4 flex items-center justify-between">

          <div className="flex items-center gap-2">
            <History
              size={18}
              className="text-muted"
            />

            <h3 className="text-sm font-semibold">
              Generation history
            </h3>
          </div>

          <button
            type="button"
            disabled={pending}
            onClick={() => router.refresh()}
            className="flex items-center gap-2 text-xs text-muted hover:text-foreground"
          >
            <RefreshCw size={14} />
            Refresh
          </button>

        </div>

        <div className="space-y-3">

          {overview.runs.length === 0 && (
            <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted">
              No scheduling runs recorded.
            </div>
          )}

          {overview.runs.map((run) => {
            const status = RUN_STATUS[run.status];
            const Icon = status.icon;

            const duration =
              run.completedAt
                ? Math.max(
                    0,
                    (
                      Date.parse(run.completedAt) -
                      Date.parse(run.startedAt)
                    ) / 1000
                  ).toFixed(1)
                : null;

            return (
              <article
                key={run.id}
                className="rounded-xl border border-border bg-surface p-4"
              >

                <div className="flex items-center gap-3">

                  <Icon
                    size={22}
                    className={`shrink-0 ${status.color} ${
                      run.status === "running"
                        ? "animate-spin"
                        : ""
                    }`}
                  />

                  <div className="min-w-0 flex-1">

                    <p className={`text-sm font-medium ${status.color}`}>
                      {status.label}
                    </p>

                    <p className="mt-1 text-xs text-muted">
                      {formatTimestamp(run.startedAt)}
                      {" UTC"}
                    </p>

                  </div>

                  <div className="text-right">

                    <p className="text-sm font-semibold text-primary">
                      +{run.created}
                    </p>

                    <p className="mt-1 text-[10px] text-muted">
                      Generated
                    </p>

                  </div>

                </div>

                <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted">
                  <span>
                    {run.skipped} existing slots
                  </span>

                  {duration !== null && (
                    <span>
                      {duration}s execution
                    </span>
                  )}
                </div>

                {run.error && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedRun(
                          expandedRun === run.id
                            ? null
                            : run.id
                        )
                      }
                      className="mt-4 text-xs font-medium text-amber-400 hover:underline"
                    >
                      {expandedRun === run.id
                        ? "Hide details"
                        : "View error details"}
                    </button>

                    {expandedRun === run.id && (
                      <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-border bg-background p-3 text-xs leading-relaxed text-muted">
                        {run.error}
                      </pre>
                    )}
                  </>
                )}

              </article>
            );
          })}

        </div>

      </section>

    </div>
  );
}

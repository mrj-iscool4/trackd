"use client";

import {
  useState,
  useTransition,
} from "react";

import { useRouter } from "next/navigation";

import {
  Trophy,
  RefreshCw,
  LoaderCircle,
  Plus,
  CircleCheck,
  CircleAlert,
  X,
} from "lucide-react";

import {
  createSeason,
  cancelSeason,
  processSeasons,
} from "@/app/admin/seasons/actions";

import type {
  CompetitiveSeason,
} from "@/types/season";

interface ActionResult {
  success: boolean;
  message: string;
}

export default function SeasonManagement({
  seasons,
}: {
  seasons: CompetitiveSeason[];
}) {

  const router = useRouter();

  const [pending, startTransition] = useTransition();

  const [showCreate, setShowCreate] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [start, setStart] = useState("");

  const [feedback, setFeedback] =
    useState<ActionResult | null>(null);

  const [cancelId, setCancelId] =
    useState<string | null>(null);

  function execute(
    action: () => Promise<ActionResult>,
    onSuccess?: () => void
  ) {

    if (pending) return;

    setFeedback(null);

    startTransition(async () => {

      try {

        const result = await action();

        setFeedback(result);

        if (result.success) {
          onSuccess?.();
          router.refresh();
        }

      } catch {

        setFeedback({
          success: false,
          message: "Unable to complete request.",
        });

      }

    });

  }

  return (
    <div className="space-y-6">

      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h2 className="text-xl font-semibold">
            Competitive seasons
          </h2>

          <p className="mt-1 text-sm text-muted">
            Manage seasonal competitions and rewards.
          </p>

        </div>

        <div className="flex flex-wrap gap-2">

          <button
            disabled={pending}
            onClick={() => execute(processSeasons)}
            className="flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-3 text-sm disabled:opacity-50"
          >
            {pending ? (
              <LoaderCircle
                size={16}
                className="animate-spin"
              />
            ) : (
              <RefreshCw size={16} />
            )}

            Process seasons
          </button>

          <button
            disabled={pending}
            onClick={() => setShowCreate(!showCreate)}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-background"
          >
            <Plus size={17} />
            New season
          </button>

        </div>

      </header>

      {feedback && (

        <div
          role="status"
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

          {feedback.message}

        </div>

      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

        {[
          ["Total seasons", seasons.length],
          ["Upcoming", seasons.filter(s => s.status === "upcoming").length],
          ["Active", seasons.filter(s => s.status === "active").length],
          ["Completed", seasons.filter(s => s.status === "completed").length],
        ].map(([label, value]) => (

          <div
            key={label}
            className="rounded-xl border border-border bg-surface p-5"
          >

            <p className="text-xs text-muted">{label}</p>

            <p className="mt-2 text-2xl font-semibold">
              {value}
            </p>

          </div>

        ))}

      </div>

      {showCreate && (

        <form
          onSubmit={(event) => {

            event.preventDefault();

            execute(
              () => createSeason({
                name,
                description,
                start,
              }),
              () => {
                setShowCreate(false);
                setName("");
                setDescription("");
                setStart("");
              }
            );

          }}
          className="space-y-4 rounded-xl border border-border bg-surface p-5"
        >

          <h3 className="font-semibold">
            Create competitive season
          </h3>

          <label className="block space-y-2">

            <span className="text-xs text-muted">
              Season name
            </span>

            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={80}
              placeholder="The Beginning"
              className="w-full rounded-lg border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
            />

          </label>

          <label className="block space-y-2">

            <span className="text-xs text-muted">
              Description
            </span>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={300}
              rows={3}
              className="w-full resize-none rounded-lg border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
            />

          </label>

          <label className="block space-y-2">

            <span className="text-xs text-muted">
              Start date (UTC)
            </span>

            <input
              type="date"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              required
              className="w-full rounded-lg border border-border bg-background px-3 py-3 text-sm"
            />

          </label>

          <p className="text-xs text-muted">
            Seasons must begin on the first day
            of a future month and last one calendar month.
          </p>

          <div className="flex gap-3">

            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-background disabled:opacity-50"
            >
              Create season
            </button>

            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-lg border border-border px-4 py-3 text-sm text-muted"
            >
              Cancel
            </button>

          </div>

        </form>

      )}

      <section className="space-y-3">

        <h3 className="font-semibold">
          All seasons
        </h3>

        {seasons.length === 0 && (

          <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted">
            No seasons have been created.
          </div>

        )}

        {seasons.map((season) => (

          <article
            key={season.id}
            className="rounded-xl border border-border bg-surface p-5"
          >

            <div className="flex items-center gap-3">

              <div className="flex size-11 items-center justify-center rounded-lg bg-background text-primary">

                <Trophy size={22} />

              </div>

              <div className="min-w-0 flex-1">

                <p className="text-xs text-muted">
                  Season {String(season.number).padStart(2, "0")}
                </p>

                <h4 className="truncate font-medium">
                  {season.name}
                </h4>

              </div>

              <span className={`text-xs capitalize ${
                season.status === "active"
                  ? "text-primary"
                  : season.status === "cancelled"
                    ? "text-red-400"
                    : "text-muted"
              }`}>
                {season.status}
              </span>

            </div>

            <p className="mt-4 text-xs text-muted">
              {season.startsAt.slice(0, 10)}
              {" — "}
              {season.endsAt.slice(0, 10)}
              {" UTC"}
            </p>

            {season.status === "upcoming" && (

              <div className="mt-4">

                {cancelId === season.id ? (

                  <div className="flex flex-wrap items-center gap-3">

                    <span className="text-xs text-red-400">
                      Confirm cancellation?
                    </span>

                    <button
                      disabled={pending}
                      onClick={() =>
                        execute(
                          () => cancelSeason(season.id),
                          () => setCancelId(null)
                        )
                      }
                      className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-400"
                    >
                      Confirm
                    </button>

                    <button
                      onClick={() => setCancelId(null)}
                      className="text-xs text-muted"
                    >
                      Keep season
                    </button>

                  </div>

                ) : (

                  <button
                    disabled={pending}
                    onClick={() => setCancelId(season.id)}
                    className="flex items-center gap-1 text-xs text-red-400 hover:underline"
                  >
                    <X size={14} />
                    Cancel season
                  </button>

                )}

              </div>

            )}

          </article>

        ))}

      </section>

    </div>
  );
}
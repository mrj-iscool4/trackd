"use client";

import { useState, useTransition } from "react";

import {
  CalendarDays,
  CircleCheck,
  CircleAlert,
  LoaderCircle,
  Save,
  Lock,
  Music,
  Pencil,
} from "lucide-react";

import SongSearch from "@/components/music/SongSearch";
import TrackArtwork from "@/components/music/TrackArtwork";

import {
  DIFFICULTY_LIST,
  getDifficulty,
  type DifficultyId,
} from "@/config/difficulties";

import {
  scheduleChallenge,
  loadChallenges,
} from "@/app/admin/actions";

import type { MusicTrack } from "@/lib/music/types";
import type { ScheduledChallenge } from "@/types/admin";

interface ChallengeSchedulerProps {
  initialDate: string;
  initialChallenges: ScheduledChallenge[];
}

export default function ChallengeScheduler({
  initialDate,
  initialChallenges,
}: ChallengeSchedulerProps) {
  const [date, setDate] = useState(initialDate);

  const [challenges, setChallenges] =
    useState(initialChallenges);

  const [difficulty, setDifficulty] =
    useState<DifficultyId>("easy");

  const [track, setTrack] =
    useState<MusicTrack | null>(null);

  const [publish, setPublish] = useState(false);

  const [pending, startTransition] = useTransition();

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const config = getDifficulty(difficulty);

  const existing = challenges.find(
    (item) => item.difficulty === difficulty
  );

  const locked = Boolean(
    existing &&
    (
      existing.players > 0 ||
      (existing.published && date <= initialDate)
    )
  );

  async function changeDate(nextDate: string) {
    if (!nextDate || pending) return;

    setError("");
    setSuccess("");

    startTransition(async () => {
      try {
        const result = await loadChallenges(nextDate);

        if (!result.success) {
          setError(
            result.error ?? "Unable to load challenges."
          );
          return;
        }

        setDate(nextDate);
        setChallenges(result.challenges ?? []);
        setTrack(null);
        setPublish(false);
      } catch {
        setError("Unable to retrieve challenges.");
      }
    });
  }

  function selectDifficulty(id: DifficultyId) {
    setDifficulty(id);
    setError("");
    setSuccess("");

    const challenge = challenges.find(
      (item) => item.difficulty === id
    );

    setTrack(challenge?.track ?? null);
    setPublish(challenge?.published ?? false);
  }

  function saveChallenge() {
    if (!track || locked || pending) return;

    setError("");
    setSuccess("");

    startTransition(async () => {
      try {
        const result = await scheduleChallenge(
          date,
          difficulty,
          track.providerId,
          publish
        );

        if (!result.success) {
          setError(
            result.error ?? "Unable to save challenge."
          );
          return;
        }

        setSuccess(
          result.message ?? "Challenge saved."
        );

        const updated = await loadChallenges(date);

        if (updated.success) {
          setChallenges(updated.challenges ?? []);
        } else {
          setError(
            "Saved successfully, but refresh the page to see the updated schedule."
          );
        }
      } catch {
        setError("Unable to complete the request.");
      }
    });
  }

  return (
    <div className="space-y-6">

      {/* Heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">
            Daily challenges
          </h2>

          <p className="mt-1 text-sm text-muted">
            Configure and schedule your daily songs.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2.5">
          <CalendarDays
            size={17}
            className="text-muted"
          />

          <input
            aria-label="Challenge date"
            type="date"
            value={date}
            disabled={pending}
            onChange={(event) =>
              void changeDate(event.target.value)
            }
            className="bg-transparent text-sm outline-none"
          />
        </div>
      </div>

      {/* Schedule progress */}

      <section className="rounded-xl border border-border bg-surface p-5">
        <div className="flex items-center justify-between">

          <div>
            <p className="text-xs text-muted">
              Scheduled challenges
            </p>

            <p className="mt-2 text-2xl font-semibold">
              {challenges.length}
              <span className="text-muted"> / 6</span>
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs text-muted">
              Published
            </p>

            <p className="mt-2 text-2xl font-semibold text-primary">
              {
                challenges.filter(
                  (item) => item.published
                ).length
              }
            </p>
          </div>

        </div>

        <div className="mt-5 h-2 overflow-hidden rounded-full bg-border">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{
              width: `${challenges.length / 6 * 100}%`,
            }}
          />
        </div>
      </section>

      {/* Difficulty schedule */}

      <section className="overflow-hidden rounded-xl border border-border bg-surface">

        {DIFFICULTY_LIST.map((item) => {
          const Icon = item.icon;

          const challenge = challenges.find(
            (entry) => entry.difficulty === item.id
          );

          const active = difficulty === item.id;

          return (
            <button
              key={item.id}
              type="button"
              disabled={pending}
              onClick={() =>
                selectDifficulty(item.id)
              }
              className={`
                flex w-full items-center gap-3
                border-b border-border p-4
                text-left transition-colors
                last:border-b-0
                ${
                  active
                    ? "bg-primary-muted"
                    : "hover:bg-surface-hover"
                }
              `}
            >

              <div
                className="flex size-10 shrink-0 items-center justify-center rounded-lg"
                style={{
                  color: item.color,
                  backgroundColor: `${item.color}15`,
                }}
              >
                <Icon size={21} />
              </div>

              {challenge && (
                <TrackArtwork
                  src={challenge.track.artwork}
                  title={challenge.track.album}
                  size="sm"
                />
              )}

              <div className="min-w-0 flex-1">
                <p
                  className="text-sm font-semibold"
                  style={{ color: item.color }}
                >
                  {item.name}
                </p>

                <p className="mt-1 truncate text-xs text-muted">
                  {challenge
                    ? `${challenge.track.title} — ${challenge.track.artist}`
                    : "No track assigned"}
                </p>
              </div>

              <span
                className={`text-xs ${
                  challenge?.published
                    ? "text-primary"
                    : "text-muted"
                }`}
              >
                {challenge
                  ? challenge.published
                    ? "Published"
                    : "Draft"
                  : "Empty"}
              </span>

              <Pencil
                size={15}
                className="shrink-0 text-muted"
              />

            </button>
          );
        })}

      </section>

      {/* Challenge editor */}

      <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">

        <h3
          className="text-lg font-semibold"
          style={{ color: config.color }}
        >
          Configure {config.name}
        </h3>

        <p className="mt-1 text-sm text-muted">
          Choose the song players will attempt to identify.
        </p>

        {locked ? (
          <div className="mt-5 flex items-center gap-3 rounded-lg border border-border bg-background p-4 text-sm text-muted">
            <Lock size={18} />

            This challenge is locked because it has
            been published today or players have started it.
          </div>
        ) : (
          <>
            <div className="mt-6">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium">
                <Music
                  size={17}
                  className="text-primary"
                />

                Select music
              </div>

              <SongSearch
                selected={track}
                onSelect={setTrack}
                disabled={pending}
                excludedIds={
                  challenges
                    .filter(
                      (item) =>
                        item.difficulty !== difficulty
                    )
                    .map((item) => item.track.id)
                }
              />
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">

              <div className="rounded-lg border border-border bg-background p-3">
                <p className="text-xs text-muted">
                  Initial audio
                </p>

                <p className="mt-2 font-semibold">
                  {config.audioDurations[0] / 1000}s
                </p>
              </div>

              <div className="rounded-lg border border-border bg-background p-3">
                <p className="text-xs text-muted">
                  Maximum XP
                </p>

                <p className="mt-2 font-semibold text-primary">
                  {config.xpReward.toLocaleString("en-GB")}
                </p>
              </div>

            </div>

            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-background p-4">
              <input
                type="checkbox"
                checked={publish}
                disabled={pending}
                onChange={(event) =>
                  setPublish(event.target.checked)
                }
                className="mt-0.5 size-4 accent-primary"
              />

              <div>
                <p className="text-sm font-medium">
                  Publish challenge
                </p>

                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Make the challenge available on its scheduled
                  UTC date. Audio playback is not implemented yet.
                </p>
              </div>
            </label>

            {publish && (
              <p className="mt-3 text-xs text-amber-400">
                Only publish for controlled session testing
                until playable audio has been configured.
              </p>
            )}

            <button
              type="button"
              disabled={!track || pending}
              onClick={saveChallenge}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-background transition hover:bg-primary-hover disabled:opacity-40"
            >
              {pending ? (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <Save size={17} />
              )}

              {pending
                ? "Processing..."
                : publish
                  ? "Publish challenge"
                  : "Save draft"}
            </button>
          </>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-400"
          >
            <CircleAlert size={17} />
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-5 flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm text-primary"
          >
            <CircleCheck size={17} />
            {success}
          </div>
        )}

      </section>

    </div>
  );
}
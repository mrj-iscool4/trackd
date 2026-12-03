import Link from "next/link";

import {
  ArrowRight,
  Headphones,
  Zap,
  Lock,
  CircleCheck,
  CircleX,
  Clock,
} from "lucide-react";

import {
  getDifficulty,
} from "@/config/difficulties";

import type {
  ChallengeOverview,
} from "@/types/game";

interface DifficultyCardProps {
  challenge: ChallengeOverview;
}

export default function DifficultyCard({
  challenge,
}: DifficultyCardProps) {
  const config = getDifficulty(
    challenge.difficulty
  );

  const Icon = config.icon;

  const won = challenge.status === "won";
  const lost = challenge.status === "lost";

  const completed = won || lost;

  const inProgress =
    challenge.status === "in_progress";

  const unavailable = !challenge.available;

  const buttonLabel = unavailable
    ? "Unavailable"
    : completed
      ? "View result"
      : inProgress
        ? "Continue challenge"
        : "Play challenge";

  return (
    <article className="flex flex-col rounded-xl border border-border bg-surface p-5 transition-colors hover:border-muted/40">

      {/* Icon and status */}

      <div className="flex items-center justify-between">

        <div
          className="flex size-12 items-center justify-center rounded-xl border"
          style={{
            color: config.color,
            backgroundColor: `${config.color}12`,
            borderColor: `${config.color}20`,
          }}
        >
          <Icon size={25} strokeWidth={2} />
        </div>

        {won ? (
          <CircleCheck
            size={20}
            className="text-primary"
            aria-label="Won"
          />
        ) : lost ? (
          <CircleX
            size={20}
            className="text-red-400"
            aria-label="Lost"
          />
        ) : inProgress ? (
          <Clock
            size={19}
            className="text-amber-400"
            aria-label="In progress"
          />
        ) : unavailable ? (
          <Lock
            size={18}
            className="text-subtle"
          />
        ) : null}

      </div>

      {/* Difficulty identity */}

      <h2
        className="mt-4 text-xl font-semibold tracking-tight"
        style={{ color: config.color }}
      >
        {config.name}
      </h2>

      <p className="mt-2 min-h-10 text-sm leading-relaxed text-muted">
        {config.description}
      </p>

      {/* Challenge information */}

      <div className="mt-5 space-y-3">

        <div className="flex items-center gap-2 text-xs text-muted">
          <Headphones size={16} />

          {config.audioDurations[0] / 1000}s initial clip
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-primary">
          <Zap size={16} />

          {completed
            ? `${challenge.xpEarned.toLocaleString("en-GB")} XP earned`
            : `Up to ${challenge.xpReward.toLocaleString("en-GB")} XP`}
        </div>

      </div>

      {/* Attempt indicators */}

      <div className="mt-5">

        <div className="mb-2 flex justify-between text-xs text-muted">
          <span>
            {won
              ? "Completed"
              : lost
                ? "Failed"
                : inProgress
                  ? "In progress"
                  : unavailable
                    ? "Awaiting challenge"
                    : "Not started"}
          </span>

          <span className="tabular-nums">
            {challenge.attemptsUsed}/{challenge.maxAttempts}
          </span>
        </div>

        <div className="flex gap-1.5">
          {Array.from(
            { length: challenge.maxAttempts },
            (_, index) => (
              <div
                key={index}
                className={`
                  h-1.5 flex-1 rounded-full
                  ${
                    index < challenge.attemptsUsed
                      ? won &&
                        index === challenge.attemptsUsed - 1
                        ? "bg-primary"
                        : "bg-amber-500/70"
                      : "bg-border"
                  }
                `}
              />
            )
          )}
        </div>

      </div>

      {/* Play button */}

      <div className="mt-auto pt-6">

        {unavailable ? (
          <button
            type="button"
            disabled
            className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-border px-4 py-3 text-sm font-medium text-subtle"
          >
            <Lock size={15} />
            {buttonLabel}
          </button>
        ) : (
          <Link
            href={`/play/${challenge.difficulty}`}
            className={`
              flex w-full items-center justify-center
              gap-2 rounded-lg px-4 py-3
              text-sm font-semibold transition-colors
              ${
                completed
                  ? "border border-border text-muted hover:bg-surface-hover hover:text-foreground"
                  : "bg-primary text-background hover:bg-primary-hover"
              }
            `}
          >
            {buttonLabel}
            <ArrowRight size={16} />
          </Link>
        )}

      </div>

    </article>
  );
}
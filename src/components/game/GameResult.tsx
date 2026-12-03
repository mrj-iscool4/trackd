import Link from "next/link";

import {
  Trophy,
  CircleX,
  ArrowRight,
  ExternalLink,
  Zap,
  Award,
} from "lucide-react";

import TrackArtwork from
  "@/components/music/TrackArtwork";

import type { GameSession } from "@/types/game";

interface GameResultProps {
  session: GameSession;
  newlyUnlockedTitles?: string[];
  completionBonus?: number;
  perfectBonus?: number;
}

export default function GameResult({
  session,
  newlyUnlockedTitles = [],
  completionBonus = 0,
  perfectBonus = 0,
}: GameResultProps) {
  const won = session.status === "won";
  const track = session.revealedTrack;

  const totalAwarded =
    session.xpEarned +
    completionBonus +
    perfectBonus;

  return (
    <section className="rounded-xl border border-border bg-surface p-6 text-center sm:p-8">

      <div
        className={`
          mx-auto flex size-20 items-center
          justify-center rounded-full
          ${
            won
              ? "bg-primary-muted text-primary"
              : "bg-red-500/10 text-red-400"
          }
        `}
      >
        {won ? (
          <Trophy size={38} />
        ) : (
          <CircleX size={38} />
        )}
      </div>

      <h2 className="mt-5 text-2xl font-bold tracking-tight">
        {won
          ? "Challenge completed!"
          : session.status === "expired"
            ? "Challenge expired"
            : "Challenge failed"}
      </h2>

      <p className="mt-2 text-sm text-muted">
        {won
          ? `Correct in ${session.attemptsUsed} ${
              session.attemptsUsed === 1
                ? "attempt"
                : "attempts"
            }.`
          : "Come back tomorrow for another challenge."}
      </p>

      {track && (
        <div className="mt-7 rounded-xl border border-border bg-background p-5">

          <p className="mb-4 text-xs font-medium uppercase tracking-wider text-muted">
            Correct answer
          </p>

          <TrackArtwork
            src={track.artwork}
            title={track.album}
            size="xl"
            className="mx-auto"
          />

          <h3 className="mt-4 text-lg font-semibold">
            {track.title}
          </h3>

          <p className="mt-1 text-sm text-muted">
            {track.artist}
          </p>

          <p className="mt-1 text-xs text-subtle">
            {track.album}
          </p>

          {track.externalUrl && (
            <a
              href={track.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-primary hover:underline"
            >
              Listen on Deezer
              <ExternalLink size={13} />
            </a>
          )}

        </div>
      )}

      <div className="mt-6 rounded-xl border border-primary/20 bg-primary-muted p-5">

        <div className="flex items-center justify-center gap-2 text-xs font-medium text-primary">
          <Zap size={16} />
          XP earned
        </div>

        <p className="mt-2 text-3xl font-bold tabular-nums text-primary">
          +{totalAwarded.toLocaleString("en-GB")} XP
        </p>

        {(completionBonus > 0 || perfectBonus > 0) && (
          <div className="mt-4 space-y-2 text-sm text-muted">

            <p>
              Challenge: +{session.xpEarned} XP
            </p>

            {completionBonus > 0 && (
              <p>
                Daily completion: +{completionBonus} XP
              </p>
            )}

            {perfectBonus > 0 && (
              <p>
                Perfect daily: +{perfectBonus} XP
              </p>
            )}

          </div>
        )}

      </div>

      {newlyUnlockedTitles.length > 0 && (
        <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">

          <Award
            size={28}
            className="mx-auto text-amber-400"
          />

          <h3 className="mt-3 font-semibold text-amber-400">
            {newlyUnlockedTitles.length === 1
              ? "New title unlocked!"
              : `${newlyUnlockedTitles.length} titles unlocked!`}
          </h3>

          <Link
            href="/account/titles"
            className="mt-2 inline-block text-xs text-muted hover:text-foreground"
          >
            View your title collection
          </Link>

        </div>
      )}

      <Link
        href="/play"
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-background transition hover:bg-primary-hover"
      >
        Back to daily challenges
        <ArrowRight size={16} />
      </Link>

    </section>
  );
}
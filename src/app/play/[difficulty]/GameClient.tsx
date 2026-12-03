"use client";

import {
  useState,
  useRef,
  useTransition,
} from "react";

import Link from "next/link";

import {
  ArrowLeft,
  Play,
  Zap,
  Headphones,
  LoaderCircle,
  CircleAlert,
  SkipForward,
  ArrowRight,
  FlaskConical,
  Copy,
  Check,
} from "lucide-react";

import {
  getDifficulty,
  type DifficultyId,
} from "@/config/difficulties";

import {
  startGame,
  submitGuess,
} from "../actions";

import AudioPlayer from
  "@/components/game/AudioPlayer";

import AttemptIndicator from
  "@/components/game/AttemptIndicator";

import GuessHistory from
  "@/components/game/GuessHistory";

import GameResult from
  "@/components/game/GameResult";

import SongSearch from
  "@/components/music/SongSearch";

import type { GameSession } from "@/types/game";
import type { MusicTrack } from "@/lib/music/types";

interface GameClientProps {
  difficulty: DifficultyId;
  testMode?: boolean;
}

export default function GameClient({
  difficulty,
  testMode = false,
}: GameClientProps) {
  const config = getDifficulty(difficulty);
  const Icon = config.icon;

  const [session, setSession] =
    useState<GameSession | null>(null);

  const [selected, setSelected] =
    useState<MusicTrack | null>(null);

  const [error, setError] = useState("");

  const [unlockedTitles, setUnlockedTitles] =
    useState<string[]>([]);

  const [completionBonus, setCompletionBonus] =
    useState(0);

  const [perfectBonus, setPerfectBonus] =
    useState(0);

  const [pending, startTransition] =
    useTransition();

  const requestInFlight = useRef(false);
  const [shareFeedback, setShareFeedback] = useState("");

  // AUDIO SOURCE
  // Connected in the secure audio delivery stage.

const audioSrc =
  session?.status === "in_progress"
    ? `/api/game/audio?session=${
        session.id
      }&attempt=${
        session.attemptsUsed + 1
      }`
    : null;

const gameplayEnabled = testMode;

  const finished = Boolean(
    session && session.status !== "in_progress"
  );

  const excludedIds =
    session?.attempts
      .filter((attempt) => attempt.guessedTrack)
      .map(
        (attempt) =>
          `${attempt.guessedTrack!.provider}:${
            attempt.guessedTrack!.providerId
          }`
      ) ?? [];

  // ─────────────────────────────────────
  // START OR RESUME CHALLENGE
  // ─────────────────────────────────────

  function handleStart() {
    if (requestInFlight.current || pending || !gameplayEnabled) return;
    requestInFlight.current = true;

    setError("");

    startTransition(async () => {
      try {
        const result = await startGame(difficulty);

        if (!result.success || !result.session) {
          setError(
            result.error ??
            "Unable to load challenge."
          );

          return;
        }

        setSession(result.session);
      } catch {
        setError(
          "Unable to connect to the game server."
        );
      } finally {
        requestInFlight.current = false;
      }
    });
  }

  // ─────────────────────────────────────
  // SUBMIT GUESS OR SKIP
  // ─────────────────────────────────────

  function handleGuess(skip = false) {
    if (
      !session ||
      pending ||
      requestInFlight.current ||
      !gameplayEnabled ||
      session.status !== "in_progress"
    ) {
      return;
    }

    if (!skip && !selected) return;
    requestInFlight.current = true;

    setError("");

    const trackId = skip
      ? null
      : selected!.providerId;

    const submittedTrack = skip
      ? null
      : selected;

    const expectedAttempt =
      session.attemptsUsed + 1;

    startTransition(async () => {
      try {
        const result = await submitGuess(
          session.id,
          expectedAttempt,
          trackId
        );

        if (!result.success || !result.session) {
          setError(
            result.error ??
            "Unable to submit your guess."
          );

          return;
        }

        const updatedSession = result.session;

        // Display live Deezer metadata when a track
        // has not yet been imported into Supabase.

        const previousGuesses = new Map(
          session.attempts.map((attempt) => [
            attempt.attemptNumber,
            attempt.guessedTrack,
          ])
        );

        updatedSession.attempts =
          updatedSession.attempts.map((attempt) => {
            if (
              attempt.attemptNumber === expectedAttempt &&
              submittedTrack
            ) {
              return {
                ...attempt,
                guessedTrack: {
                  provider: submittedTrack.provider,
                  providerId: submittedTrack.providerId,
                  title: submittedTrack.title,
                  artist: submittedTrack.artist,
                  artwork: submittedTrack.artwork,
                },
              };
            }

            return {
              ...attempt,
              guessedTrack:
                previousGuesses.get(
                  attempt.attemptNumber
                ) ?? attempt.guessedTrack,
            };
          });

        setSession(updatedSession);
        setSelected(null);

        setUnlockedTitles(
          result.newlyUnlockedTitles ?? []
        );

        setCompletionBonus(
          result.rewards?.completionBonus ?? 0
        );

        setPerfectBonus(
          result.rewards?.perfectBonus ?? 0
        );
      } catch {
        setError(
          "Unable to connect to the game server."
        );
      } finally {
        requestInFlight.current = false;
      }
    });
  }

  async function shareResult() {
    if (!session || session.status === "in_progress") return;

    const won = session.status === "won";
    const cells = Array.from(
      { length: session.challenge.maxAttempts },
      (_, index) => index >= session.attemptsUsed
        ? "⬜"
        : won && index === session.attemptsUsed - 1
          ? "🟩"
          : "🟥"
    ).join("");

    const result = [
      `Trackd | ${config.name}`,
      `${won ? session.attemptsUsed : "X"}/${session.challenge.maxAttempts}`,
      cells,
      `${window.location.origin}/play`,
    ].join("\\n");

    try {
      await navigator.clipboard.writeText(result);
      setShareFeedback("Copied to clipboard");
    } catch {
      setShareFeedback("Clipboard unavailable. Try again.");
    }
  }

  // ─────────────────────────────────────
  // GAME INTERFACE
  // ─────────────────────────────────────

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 px-4 pb-12 pt-6 sm:px-6 sm:pt-10">

      {/* Navigation */}

      <div className="flex items-center justify-between">

        <Link
          href="/play"
          className="inline-flex items-center gap-2 text-sm text-muted transition hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Daily challenges
        </Link>

        <span className="text-xs text-subtle">
          Daily game
        </span>

      </div>

      {/* Difficulty header */}

      <header className="relative overflow-hidden rounded-2xl border border-border bg-surface px-5 py-8 text-center sm:py-10">

        <div
          className="mx-auto flex size-16 items-center justify-center rounded-2xl border"
          style={{
            color: config.color,
            backgroundColor: `${config.color}12`,
            borderColor: `${config.color}25`,
          }}
        >
          <Icon size={32} />
        </div>

        <h1
          className="mt-5 text-3xl font-bold tracking-tight"
          style={{ color: config.color }}
        >
          {config.name}
        </h1>

        <p className="mt-2 text-sm text-muted">
          Listen carefully. Guess the track. Climb the leaderboard.
        </p>

      </header>

      {/* Testing notice */}

      {testMode && (
        <div className="flex items-start gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-4 text-xs leading-relaxed text-amber-400">

          <FlaskConical
            size={18}
            className="shrink-0"
          />

          <div>
            <p className="font-semibold">
              Owner testing mode
            </p>

<p className="mt-1">
  Gameplay is restricted to Owner testing. XP and statistics are live.
</p>
          </div>

        </div>
      )}

      {/* Error message */}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-lg border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-400"
        >
          <CircleAlert
            size={18}
            className="shrink-0"
          />

          {error}
        </div>
      )}

      {/* Start screen */}

      {!session && (
        <section className="rounded-2xl border border-border bg-surface p-4 sm:p-6">

          <div className="grid grid-cols-3 gap-2 sm:gap-3">

            <div className="rounded-lg border border-border bg-background p-3 text-center">

              <Headphones
                size={19}
                className="mx-auto text-muted"
              />

              <p className="mt-3 text-lg font-semibold">
                {config.audioDurations[0] / 1000}s
              </p>

              <p className="mt-1 text-xs text-muted">
                Initial clip
              </p>

            </div>

            <div className="rounded-lg border border-border bg-background p-3 text-center">

              <Icon
                size={19}
                className="mx-auto text-muted"
              />

              <p className="mt-3 text-lg font-semibold">
                6
              </p>

              <p className="mt-1 text-xs text-muted">
                Attempts
              </p>

            </div>

            <div className="rounded-lg border border-border bg-background p-3 text-center">

              <Zap
                size={19}
                className="mx-auto text-primary"
              />

              <p className="mt-3 text-lg font-semibold text-primary">
                {config.xpReward.toLocaleString("en-GB")}
              </p>

              <p className="mt-1 text-xs text-muted">
                Maximum XP
              </p>

            </div>

          </div>

          <p className="mt-5 text-center text-xs leading-relaxed text-muted">Each incorrect guess or skip unlocks a longer clip. Earlier correct guesses earn more XP.</p>

          <button
            type="button"
            disabled={pending || !gameplayEnabled}
            onClick={handleStart}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3.5 text-sm font-semibold text-background transition hover:bg-primary-hover disabled:opacity-40"
          >
            {pending ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            ) : (
              <Play size={18} />
            )}

            {pending
              ? "Loading challenge..."
              : gameplayEnabled
                ? "Start or resume challenge"
                : "Audio unavailable"}
          </button>

        </section>
      )}

      {/* Active gameplay */}

      {session && !finished && (
        <>

          <AudioPlayer
            key={`${session.id}:${session.attemptsUsed}`}
            src={audioSrc}
            duration={session.currentAudioDuration}
            color={config.color}
            disabled={pending}
          />

          <section className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-5">

            <div className="flex items-center justify-between">

              <h2 className="text-sm font-semibold">
                Attempt {session.attemptsUsed + 1}
                {" of "}
                {session.challenge.maxAttempts}
              </h2>

              <div className="flex items-center gap-1.5 text-sm font-semibold text-primary">
                <Zap size={16} />

                {session.potentialXP.toLocaleString("en-GB")}
                {" XP"}
              </div>

            </div>

            <AttemptIndicator
              session={session}
              color={config.color}
            />

            <div className="flex items-center justify-between gap-3 text-xs text-muted">
              <span>Clip: {session.currentAudioDuration / 1000}s</span>
              <span>{session.challenge.maxAttempts - session.attemptsUsed} attempts remaining</span>
            </div>

            <SongSearch
              selected={selected}
              onSelect={setSelected}
              disabled={pending || !gameplayEnabled}
              excludedIds={excludedIds}
            />

            <div className="grid grid-cols-[1fr_2fr] gap-2 sm:gap-3">

              <button
                type="button"
                disabled={pending || !gameplayEnabled}
                onClick={() => handleGuess(true)}
                className="flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-3 text-sm font-medium text-muted transition hover:bg-surface-hover hover:text-foreground disabled:opacity-40"
              >
                <SkipForward size={16} />
                Skip
              </button>

              <button
                type="button"
                disabled={
                  !selected ||
                  pending ||
                  !gameplayEnabled
                }
                onClick={() => handleGuess(false)}
                className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-background transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
              >
                {pending ? (
                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <ArrowRight size={17} />
                )}

                {pending
                  ? "Processing..."
                  : "Submit guess"}
              </button>

            </div>

          </section>

        </>
      )}

      {/* Finished gameplay */}

      {session && finished && (
        <>

          <GameResult
            session={session}
            newlyUnlockedTitles={unlockedTitles}
            completionBonus={completionBonus}
            perfectBonus={perfectBonus}
          />

          <AttemptIndicator
            session={session}
            color={config.color}
          />

          <section className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
            <h2 className="text-sm font-semibold">Share your daily result</h2>
            <p className="mt-1 text-xs text-muted">
              Share your score without revealing the song.
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={shareResult}
                className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-background hover:bg-primary-hover"
              >
                {shareFeedback === "Copied to clipboard" ? <Check size={16} /> : <Copy size={16} />}
                Copy result
              </button>
              <Link
                href="/play"
                className="flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-3 text-sm font-medium hover:bg-surface-hover"
              >
                Daily challenges <ArrowRight size={16} />
              </Link>
            </div>
            <p role="status" className="mt-2 text-xs text-muted">{shareFeedback}</p>
          </section>

        </>
      )}

      {/* Previous guesses */}

      {session && (
        <GuessHistory
          attempts={session.attempts}
        />
      )}

    </div>
  );
}
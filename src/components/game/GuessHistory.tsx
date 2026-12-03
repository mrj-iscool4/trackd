import {
  CircleCheck,
  CircleX,
  SkipForward,
  History,
} from "lucide-react";

import TrackArtwork from
  "@/components/music/TrackArtwork";

import type {
  GameAttempt,
} from "@/types/game";

interface GuessHistoryProps {
  attempts: GameAttempt[];
}

export default function GuessHistory({
  attempts,
}: GuessHistoryProps) {
  return (
    <section className="space-y-3">

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History
            size={16}
            className="text-muted"
          />

          <h2 className="text-sm font-semibold">
            Previous guesses
          </h2>
        </div>

        <span className="text-xs text-muted">
          {attempts.length}/6
        </span>
      </div>

      {attempts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
          <p className="text-sm text-muted">
            No guesses submitted yet.
          </p>
        </div>
      ) : (
        <div className="space-y-2">

          {attempts.map((attempt) => {
            const correct =
              attempt.result === "correct";

            const skipped =
              attempt.result === "skipped";

            return (
              <article
                key={attempt.id}
                className={`
                  flex items-center gap-3 rounded-lg
                  border p-3
                  ${
                    correct
                      ? "border-primary/20 bg-primary-muted"
                      : "border-border bg-surface"
                  }
                `}
              >

                <span className="w-4 shrink-0 text-center text-xs tabular-nums text-subtle">
                  {attempt.attemptNumber}
                </span>

                {skipped ? (
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-surface-hover">
                    <SkipForward
                      size={20}
                      className="text-muted"
                    />
                  </div>
                ) : (
                  <TrackArtwork
                    src={attempt.guessedTrack?.artwork}
                    title={
                      attempt.guessedTrack?.title ??
                      "Unknown track"
                    }
                    size="md"
                  />
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {skipped
                      ? "Skipped attempt"
                      : attempt.guessedTrack?.title ??
                        "Unknown track"}
                  </p>

                  <p className="mt-1 truncate text-xs text-muted">
                    {skipped
                      ? "No guess submitted"
                      : attempt.guessedTrack?.artist ??
                        "Unknown artist"}
                  </p>
                </div>

                <span className="text-xs tabular-nums text-muted">
                  {attempt.audioDuration / 1000}s
                </span>

                {correct ? (
                  <CircleCheck
                    size={20}
                    className="shrink-0 text-primary"
                  />
                ) : skipped ? (
                  <SkipForward
                    size={18}
                    className="shrink-0 text-muted"
                  />
                ) : (
                  <CircleX
                    size={20}
                    className="shrink-0 text-red-400"
                  />
                )}

              </article>
            );
          })}

        </div>
      )}

    </section>
  );
}
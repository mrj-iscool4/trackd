
"use client";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  CircleCheck,
  CircleX,
  SkipForward,
  History,
  Music2,
  Headphones,
} from "lucide-react";

import TrackArtwork from
  "@/components/music/TrackArtwork";

import type {
  GameAttempt,
} from "@/types/game";

// =========================================
// TYPES
// =========================================

interface GuessHistoryProps {
  attempts: GameAttempt[];
  maxAttempts?: number;
}

// =========================================
// COMPONENT
// =========================================

export default function GuessHistory({
  attempts,
  maxAttempts = 6,
}: GuessHistoryProps) {
  const reducedMotion = useReducedMotion();

  return (
    <section
      aria-label="Previous guesses"
      className="space-y-3"
    >
      {/* HEADER */}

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

        <div className="
          rounded-md border border-border
          bg-surface px-2 py-1
          text-[11px] font-medium
          tabular-nums text-muted
        ">
          {attempts.length}/{maxAttempts}
        </div>
      </div>

      {/* HISTORY CONTENT */}

      <AnimatePresence mode="wait" initial={false}>

        {attempts.length === 0 ? (

          <motion.div
            key="empty"
            initial={false}
            animate={{ opacity: 1 }}
            exit={{
              opacity: 0,
              scale: reducedMotion ? 1 : 0.98,
            }}
            transition={{
              duration: reducedMotion ? 0 : 0.15,
            }}
            className="
              flex flex-col items-center
              rounded-xl border border-dashed
              border-border bg-surface/40
              px-4 py-8 text-center
            "
          >
            <div className="
              flex size-11 items-center
              justify-center rounded-xl
              border border-border bg-background
            ">
              <Music2
                size={20}
                className="text-subtle"
              />
            </div>

            <p className="
              mt-3 text-sm font-medium text-muted
            ">
              No guesses yet
            </p>

            <p className="
              mt-1 text-xs leading-relaxed
              text-subtle
            ">
              Your guesses will appear here
              as you play.
            </p>

          </motion.div>

        ) : (

          <motion.div
            key="history"
            className="space-y-2"
            initial={false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: reducedMotion ? 0 : 0.15,
            }}
          >

            <AnimatePresence initial={false}>

              {attempts.map((attempt) => {

                const correct =
                  attempt.result === "correct";

                const skipped =
                  attempt.result === "skipped";

                const appearance = correct
                  ? {
                      color: "#24E263",
                      background: "#24E2630D",
                      border: "#24E26350",
                      label: "Correct answer",
                      icon: CircleCheck,
                    }
                  : skipped
                    ? {
                        color: "#FBBF24",
                        background: "#F59E0B08",
                        border: "#F59E0B25",
                        label: "Skipped",
                        icon: SkipForward,
                      }
                    : {
                        color: "#F87171",
                        background: "#EF444408",
                        border: "#EF444425",
                        label: "Incorrect",
                        icon: CircleX,
                      };

                const ResultIcon = appearance.icon;

                return (
                  <motion.article
                    layout={!reducedMotion}
                    key={attempt.id}
                    initial={
                      reducedMotion
                        ? false
                        : {
                            opacity: 0,
                            y: -8,
                            scale: 0.98,
                          }
                    }
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                    }}
                    exit={{
                      opacity: 0,
                      scale: reducedMotion ? 1 : 0.97,
                    }}
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : {
                            type: "spring",
                            stiffness: 350,
                            damping: 28,
                          }
                    }
                    style={{
                      backgroundColor:
                        appearance.background,

                      borderColor:
                        appearance.border,
                    }}
                    aria-label={
                      `Attempt ${attempt.attemptNumber}: ` +
                      appearance.label
                    }
                    className="
                      relative flex items-center
                      gap-2.5 overflow-hidden
                      rounded-xl border p-3
                      sm:gap-3 sm:p-4
                    "
                  >

                    {/* RESULT ACCENT */}

                    <div
                      aria-hidden="true"
                      className="
                        absolute inset-y-3
                        left-0 w-0.5 rounded-r-full
                      "
                      style={{
                        backgroundColor:
                          appearance.color,
                      }}
                    />

                    {/* ATTEMPT NUMBER */}

                    <span className="
                      w-5 shrink-0 text-center
                      text-[11px] font-medium
                      tabular-nums text-subtle
                    ">
                      {String(
                        attempt.attemptNumber
                      ).padStart(2, "0")}
                    </span>

                    {/* ARTWORK */}

                    {skipped ? (

                      <div className="
                        flex size-11 shrink-0
                        items-center justify-center
                        rounded-lg bg-amber-500/10
                      ">
                        <SkipForward
                          size={20}
                          className="text-amber-400"
                          aria-hidden="true"
                        />
                      </div>

                    ) : (

                      <TrackArtwork
                        src={
                          attempt.guessedTrack?.artwork
                        }
                        title={
                          attempt.guessedTrack?.title ??
                          "Unknown track"
                        }
                        size="md"
                      />

                    )}

                    {/* SONG DETAILS */}

                    <div className="min-w-0 flex-1">

                      <p className="
                        truncate text-sm font-semibold
                      ">
                        {skipped
                          ? "Skipped attempt"
                          : attempt.guessedTrack?.title ??
                            "Unknown track"}
                      </p>

                      <p className="
                        mt-0.5 truncate
                        text-xs text-muted
                      ">
                        {skipped
                          ? "No guess submitted"
                          : attempt.guessedTrack?.artist ??
                            "Unknown artist"}
                      </p>

                      <p
                        className="
                          mt-1 text-[10px]
                          font-medium
                        "
                        style={{
                          color: appearance.color,
                        }}
                      >
                        {appearance.label}
                      </p>

                    </div>

                    {/* AUDIO DURATION */}

                    <div className="
                      flex shrink-0 items-center
                      gap-1 rounded-md
                      bg-background/60 px-2 py-1
                      text-[10px] tabular-nums
                      text-muted
                    ">
                      <Headphones
                        size={12}
                        aria-hidden="true"
                        className="hidden sm:block"
                      />

                      {attempt.audioDuration / 1000}s
                    </div>

                    {/* RESULT ICON */}

                    <motion.div
                      initial={
                        reducedMotion
                          ? false
                          : {
                              opacity: 0,
                              scale: 0.7,
                            }
                      }
                      animate={{
                        opacity: 1,
                        scale: 1,
                      }}
                      transition={
                        reducedMotion
                          ? { duration: 0 }
                          : {
                              type: "spring",
                              stiffness: 400,
                              damping: 16,
                              delay: 0.08,
                            }
                      }
                      className="shrink-0"
                      style={{
                        color: appearance.color,
                      }}
                    >
                      <ResultIcon
                        size={21}
                        strokeWidth={correct ? 2.5 : 2}
                        aria-hidden="true"
                      />
                    </motion.div>

                    {/* SUCCESS LIGHT SWEEP */}

                    {correct && !reducedMotion && (
                      <motion.div
                        aria-hidden="true"
                        initial={{
                          x: "-150%",
                          opacity: 0.8,
                        }}
                        animate={{
                          x: "350%",
                          opacity: 0,
                        }}
                        transition={{
                          duration: 0.9,
                          ease: "easeOut",
                        }}
                        className="
                          pointer-events-none
                          absolute inset-y-0
                          left-0 w-1/3 -skew-x-12
                          bg-gradient-to-r
                          from-transparent
                          via-white/10
                          to-transparent
                        "
                      />
                    )}

                  </motion.article>
                );
              })}

            </AnimatePresence>

          </motion.div>

        )}

      </AnimatePresence>

    </section>
  );
}

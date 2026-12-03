
"use client";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  Check,
  X,
  SkipForward,
  AudioLines,
  Lock,
  Minus,
} from "lucide-react";

import type { GameSession } from "@/types/game";

// ─────────────────────────────────────
// TYPES
// ─────────────────────────────────────

interface AttemptIndicatorProps {
  session: GameSession;
  color: string;
}

type AttemptState =
  | "correct"
  | "incorrect"
  | "skipped"
  | "active"
  | "locked"
  | "unused";

// ─────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────

export default function AttemptIndicator({
  session,
  color,
}: AttemptIndicatorProps) {
  const reducedMotion = useReducedMotion();

  const finished = session.status !== "in_progress";

  function getAppearance(state: AttemptState) {
    switch (state) {
      case "correct":
        return {
          color: "#24E263",
          backgroundColor: "#24E26315",
          borderColor: "#24E26380",
          shadow: "#24E26325",
          icon: Check,
          label: "Correct",
        };

      case "incorrect":
        return {
          color: "#F87171",
          backgroundColor: "#EF444415",
          borderColor: "#EF444460",
          shadow: "#EF444420",
          icon: X,
          label: "Incorrect",
        };

      case "skipped":
        return {
          color: "#FBBF24",
          backgroundColor: "#F59E0B12",
          borderColor: "#F59E0B50",
          shadow: "#F59E0B15",
          icon: SkipForward,
          label: "Skipped",
        };

      case "active":
        return {
          color,
          backgroundColor: `${color}12`,
          borderColor: `${color}90`,
          shadow: `${color}20`,
          icon: AudioLines,
          label: "Current attempt",
        };

      case "unused":
        return {
          color: "#697469",
          backgroundColor: "#181D18",
          borderColor: "#293029",
          shadow: "transparent",
          icon: Minus,
          label: "Unused",
        };

      default:
        return {
          color: "#697469",
          backgroundColor: "#181D18",
          borderColor: "#293029",
          shadow: "transparent",
          icon: Lock,
          label: "Locked",
        };
    }
  }

  return (
    <div
      role="list"
      aria-label="Challenge attempt history"
      className="grid grid-cols-6 gap-1.5 sm:gap-2"
    >
      {Array.from(
        { length: session.challenge.maxAttempts },
        (_, index) => {
          const attemptNumber = index + 1;

          const attempt = session.attempts.find(
            (item) =>
              item.attemptNumber === attemptNumber
          );

          const active =
            !finished &&
            index === session.attemptsUsed;

          const state: AttemptState =
            attempt?.result === "correct"
              ? "correct"
              : attempt?.result === "incorrect"
                ? "incorrect"
                : attempt?.result === "skipped"
                  ? "skipped"
                  : active
                    ? "active"
                    : finished
                      ? "unused"
                      : "locked";

          const appearance = getAppearance(state);
          const Icon = appearance.icon;

          const latestAttempt =
            attemptNumber === session.attemptsUsed &&
            Boolean(attempt);

          return (
            <motion.div
              key={attemptNumber}
              role="listitem"
              aria-label={`Attempt ${attemptNumber}: ${appearance.label}`}
              aria-current={active ? "step" : undefined}
              title={appearance.label}
              initial={
                reducedMotion
                  ? false
                  : {
                      opacity: 0,
                      y: 8,
                      scale: 0.94,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              transition={{
                duration: reducedMotion ? 0 : 0.25,
                delay: reducedMotion ? 0 : index * 0.045,
              }}
              className="relative min-w-0"
            >
              <motion.div
                initial={false}
                animate={{
                  backgroundColor:
                    appearance.backgroundColor,

                  borderColor:
                    appearance.borderColor,

                  color:
                    appearance.color,

                  boxShadow:
                    state === "active" ||
                    state === "correct"
                      ? `0 0 16px ${appearance.shadow}`
                      : "0 0 0 transparent",
                }}
                transition={{
                  duration: reducedMotion ? 0 : 0.3,
                }}
                className="
                  relative flex h-16 flex-col
                  items-center justify-center
                  gap-1 overflow-hidden rounded-xl
                  border sm:h-[72px]
                "
              >
                {/* Active attempt pulse */}

                {state === "active" && !reducedMotion && (
                  <motion.div
                    aria-hidden="true"
                    className="
                      pointer-events-none
                      absolute inset-0 rounded-xl
                    "
                    animate={{
                      opacity: [0.2, 0.65, 0.2],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    style={{
                      boxShadow: `inset 0 0 14px ${color}25`,
                    }}
                  />
                )}

                {/* Animated result icon */}

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={state}
                    initial={
                      reducedMotion
                        ? false
                        : {
                            opacity: 0,
                            scale: 0.6,
                          }
                    }
                    animate={
                      reducedMotion
                        ? {
                            opacity: 1,
                            scale: 1,
                          }
                        : latestAttempt &&
                            state === "incorrect"
                          ? {
                              opacity: 1,
                              scale: 1,
                              x: [0, -4, 4, -3, 3, 0],
                            }
                          : latestAttempt &&
                              state === "correct"
                            ? {
                                opacity: 1,
                                scale: [0.6, 1.25, 1],
                              }
                            : {
                                opacity: 1,
                                scale: 1,
                              }
                    }
                    exit={
                      reducedMotion
                        ? { opacity: 0 }
                        : {
                            opacity: 0,
                            scale: 0.7,
                          }
                    }
                    transition={{
                      duration: reducedMotion ? 0 : 0.35,
                      ease: "easeOut",
                    }}
                    className="relative z-10 flex items-center justify-center"
                  >
                    <Icon
                      size={
                        state === "locked" ||
                        state === "unused"
                          ? 17
                          : 23
                      }
                      strokeWidth={
                        state === "correct" ? 2.8 : 2
                      }
                      aria-hidden="true"
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Attempt number */}

                <span
                  className="
                    relative z-10 text-[10px]
                    font-medium tabular-nums
                    sm:text-[11px]
                  "
                  style={{
                    opacity:
                      state === "active" ? 1 : 0.7,
                  }}
                >
                  {attemptNumber}
                </span>

                {/* Correct answer highlight */}

                {state === "correct" && !reducedMotion && (
                  <motion.div
                    aria-hidden="true"
                    initial={{
                      x: "-150%",
                      opacity: 0.8,
                    }}
                    animate={{
                      x: "250%",
                      opacity: 0,
                    }}
                    transition={{
                      duration: 0.85,
                      ease: "easeOut",
                    }}
                    className="
                      pointer-events-none
                      absolute inset-y-0 left-0
                      w-1/2 -skew-x-12
                      bg-gradient-to-r
                      from-transparent
                      via-white/20
                      to-transparent
                    "
                  />
                )}
              </motion.div>
            </motion.div>
          );
        }
      )}
    </div>
  );
}

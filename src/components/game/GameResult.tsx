
"use client";

import {
  useEffect,
  useState,
} from "react";

import Link from "next/link";

import {
  motion,
  useReducedMotion,
  animate,
} from "motion/react";

import {
  Trophy,
  CircleX,
  ArrowRight,
  ExternalLink,
  Zap,
  Award,
  Clock3,
  Target,
  Sparkles,
  CheckCircle2,
  Disc3,
  ChevronRight,
} from "lucide-react";

import TrackArtwork from
  "@/components/music/TrackArtwork";

import type { GameSession } from "@/types/game";

// =========================================
// TYPES
// =========================================

interface GameResultProps {
  session: GameSession;
  newlyUnlockedTitles?: string[];
  completionBonus?: number;
  perfectBonus?: number;
}

// =========================================
// CONFIGURATION
// =========================================

const PARTICLE_COLORS = [
  "#24E263",
  "#86EFAC",
  "#FBBF24",
  "#F5F7F5",
  "#16A34A",
];

const PARTICLES = Array.from(
  { length: 36 },
  (_, index) => {
    const angle = index * 2.39996;
    const distance = 65 + (index % 11) * 16;

    return {
      id: index,
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance + 65,
      rotate: (index % 2 === 0 ? 1 : -1) *
        (180 + index * 17),
      size: 4 + (index % 4),
      color:
        PARTICLE_COLORS[
          index % PARTICLE_COLORS.length
        ],
      duration: 1.1 + (index % 7) * 0.15,
      delay: (index % 6) * 0.025,
    };
  }
);

// =========================================
// ANIMATED XP COUNTER
// =========================================

function XPCounter({
  value,
}: {
  value: number;
}) {
  const reducedMotion = useReducedMotion();

  const [displayValue, setDisplayValue] =
    useState(0);

  useEffect(() => {
    if (reducedMotion) return;

    const controls = animate(0, value, {
      duration: 1.35,
      delay: 0.25,
      ease: "easeOut",

      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
    });

    return () => controls.stop();
  }, [value, reducedMotion]);

  return (
    <span aria-hidden="true">
      {(reducedMotion
        ? value
        : displayValue
      ).toLocaleString("en-GB")}
    </span>
  );
}

// =========================================
// VICTORY PARTICLES
// =========================================

function VictoryParticles() {
  return (
    <div
      aria-hidden="true"
      className="
        pointer-events-none absolute
        inset-0 z-20 overflow-hidden
      "
    >
      {PARTICLES.map((particle) => (
        <motion.span
          key={particle.id}
          initial={{
            x: 0,
            y: 0,
            opacity: 0,
            rotate: 0,
            scale: 0,
          }}
          animate={{
            x: particle.x,
            y: particle.y,
            opacity: [0, 1, 1, 0],
            rotate: particle.rotate,
            scale: [0, 1, 1, 0.5],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay + 0.2,
            ease: "easeOut",
          }}
          style={{
            position: "absolute",
            left: "50%",
            top: 75,
            width: particle.size,
            height: particle.size * 1.5,
            backgroundColor: particle.color,
            borderRadius: 2,
          }}
        />
      ))}
    </div>
  );
}

// =========================================
// GAME RESULT
// =========================================

export default function GameResult({
  session,
  newlyUnlockedTitles = [],
  completionBonus = 0,
  perfectBonus = 0,
}: GameResultProps) {
  const reducedMotion = useReducedMotion();

  const won = session.status === "won";
  const expired = session.status === "expired";

  const firstAttempt =
    won && session.attemptsUsed === 1;

  const track = session.revealedTrack;

  const totalAwarded =
    session.xpEarned +
    completionBonus +
    perfectBonus;

  const StatusIcon = won
    ? Trophy
    : expired
      ? Clock3
      : CircleX;

  const heading = firstAttempt
    ? "First try!"
    : won
      ? "Nicely played."
      : expired
        ? "Challenge expired"
        : "Better luck tomorrow.";

  const description = won
    ? `You guessed the song in ${
        session.attemptsUsed
      } ${
        session.attemptsUsed === 1
          ? "attempt"
          : "attempts"
      }.`
    : expired
      ? "This daily challenge has ended."
      : "A new challenge awaits you tomorrow.";

  const containerVariants = {
    hidden: {
      opacity: 0,
    },

    visible: {
      opacity: 1,

      transition: {
        duration: reducedMotion ? 0 : 0.25,

        staggerChildren:
          reducedMotion ? 0 : 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: {
      opacity: 0,
      y: reducedMotion ? 0 : 14,
    },

    visible: {
      opacity: 1,
      y: 0,

      transition: {
        duration: reducedMotion ? 0 : 0.4,
      },
    },
  };

  return (
    <motion.section
      variants={containerVariants}
      initial={reducedMotion ? false : "hidden"}
      animate="visible"
      aria-label="Challenge results"
      className="
        relative isolate overflow-hidden
        rounded-2xl border border-border
        bg-surface
      "
    >

      {/* VICTORY PARTICLES */}

      {won && !reducedMotion && (
        <VictoryParticles />
      )}

      {/* AMBIENT BACKGROUND */}

      <div
        aria-hidden="true"
        className={`
          pointer-events-none absolute
          left-1/2 top-0 -z-10
          h-64 w-full max-w-md
          -translate-x-1/2
          rounded-full blur-[100px]
          ${
            won
              ? "bg-primary/10"
              : expired
                ? "bg-amber-500/5"
                : "bg-red-500/5"
          }
        `}
      />

      <div className="p-5 sm:p-8">

        {/* RESULT HEADER */}

        <motion.header
          variants={itemVariants}
          className="text-center"
        >

          <div className="relative mx-auto size-24">

            {won && !reducedMotion && (
              <motion.div
                aria-hidden="true"
                initial={{
                  opacity: 0.5,
                  scale: 0.85,
                }}
                animate={{
                  opacity: 0,
                  scale: 1.65,
                }}
                transition={{
                  duration: 1.2,
                  delay: 0.2,
                  ease: "easeOut",
                }}
                className="
                  absolute inset-0
                  rounded-full
                  border-2 border-primary
                "
              />
            )}

            <motion.div
              initial={
                reducedMotion
                  ? false
                  : {
                      scale: 0.55,
                      opacity: 0,
                    }
              }
              animate={{
                scale: 1,
                opacity: 1,
              }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : {
                      type: "spring",
                      stiffness: 260,
                      damping: 15,
                    }
              }
              className={`
                relative flex size-full
                items-center justify-center
                rounded-full border
                ${
                  won
                    ? "border-primary/30 bg-primary-muted text-primary shadow-[0_0_40px_#24E26318]"
                    : expired
                      ? "border-amber-500/20 bg-amber-500/10 text-amber-400"
                      : "border-red-500/20 bg-red-500/10 text-red-400"
                }
              `}
            >
              <StatusIcon
                size={43}
                strokeWidth={1.7}
              />
            </motion.div>

          </div>

          <p className={`
            mt-6 text-[10px] font-bold
            uppercase tracking-[0.2em]
            ${
              won
                ? "text-primary"
                : expired
                  ? "text-amber-400"
                  : "text-red-400"
            }
          `}>
            {firstAttempt
              ? "Perfect guess"
              : won
                ? "Challenge complete"
                : expired
                  ? "Time expired"
                  : "Challenge failed"}
          </p>

          <h2 className="
            mt-2 text-3xl font-bold
            tracking-tight sm:text-4xl
          ">
            {heading}
          </h2>

          <p className="
            mt-2 text-sm leading-relaxed
            text-muted
          ">
            {description}
          </p>

        </motion.header>

        {/* CHALLENGE STATISTICS */}

        <motion.div
          variants={itemVariants}
          className="mt-7 grid grid-cols-2 gap-3"
        >

          <div className="
            rounded-xl border border-border
            bg-background/70 p-4 text-center
          ">
            <Target
              size={19}
              className="mx-auto text-muted"
            />

            <p className="
              mt-2 text-xl font-bold tabular-nums
            ">
              {session.attemptsUsed}

              <span className="
                text-sm font-medium text-subtle
              ">
                /{session.challenge.maxAttempts}
              </span>
            </p>

            <p className="mt-1 text-xs text-muted">
              Attempts used
            </p>
          </div>

          <div className="
            rounded-xl border border-border
            bg-background/70 p-4 text-center
          ">
            {won ? (
              <CheckCircle2
                size={19}
                className="mx-auto text-primary"
              />
            ) : (
              <CircleX
                size={19}
                className="mx-auto text-muted"
              />
            )}

            <p className={`
              mt-2 text-xl font-bold
              ${
                won
                  ? "text-primary"
                  : "text-muted"
              }
            `}>
              {won
                ? "Victory"
                : expired
                  ? "Expired"
                  : "Defeat"}
            </p>

            <p className="mt-1 text-xs text-muted">
              Challenge result
            </p>
          </div>

        </motion.div>

        {/* ANSWER REVEAL */}

        {track && (
          <motion.div
            variants={itemVariants}
            className="
              relative mt-5 overflow-hidden
              rounded-xl border border-border
              bg-background p-5
              text-center sm:p-7
            "
          >

            <div className="
              flex items-center justify-center
              gap-2 text-[10px] font-semibold
              uppercase tracking-widest text-muted
            ">
              <Disc3 size={14} />
              Today&apos;s mystery track
            </div>

            <motion.div
              initial={
                reducedMotion
                  ? false
                  : {
                      opacity: 0,
                      scale: 0.85,
                      rotate: -5,
                    }
              }
              animate={{
                opacity: 1,
                scale: 1,
                rotate: 0,
              }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : {
                      type: "spring",
                      stiffness: 200,
                      damping: 20,
                      delay: 0.3,
                    }
              }
              className="mt-5"
            >
              <TrackArtwork
                src={track.artwork}
                title={track.album}
                size="xl"
                className="mx-auto shadow-xl"
              />
            </motion.div>

            <h3 className="
              mt-5 break-words text-xl
              font-bold tracking-tight
            ">
              {track.title}
            </h3>

            <p className="
              mt-1 text-sm font-medium
              text-muted
            ">
              {track.artist}
            </p>

            {track.album && (
              <p className="
                mt-1 text-xs text-subtle
              ">
                {track.album}
              </p>
            )}

            {track.externalUrl && (
              <motion.a
                whileHover={
                  reducedMotion
                    ? undefined
                    : { y: -2 }
                }
                whileTap={
                  reducedMotion
                    ? undefined
                    : { scale: 0.97 }
                }
                href={track.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  mt-5 inline-flex items-center
                  justify-center gap-2
                  rounded-lg border border-border
                  bg-surface px-4 py-2.5
                  text-xs font-medium
                  text-foreground transition-colors
                  hover:bg-surface-hover
                "
              >
                Listen on Deezer
                <ExternalLink size={13} />
              </motion.a>
            )}

          </motion.div>
        )}

        {/* XP REWARDS */}

        <motion.div
          variants={itemVariants}
          className={`
            relative mt-5 overflow-hidden
            rounded-xl border p-5 sm:p-6
            ${
              totalAwarded > 0
                ? "border-primary/25 bg-primary-muted"
                : "border-border bg-background"
            }
          `}
        >

          {totalAwarded > 0 && !reducedMotion && (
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
                duration: 1.2,
                delay: 0.65,
                ease: "easeOut",
              }}
              className="
                pointer-events-none absolute
                inset-y-0 left-0 w-1/3
                -skew-x-12 bg-gradient-to-r
                from-transparent via-white/10
                to-transparent
              "
            />
          )}

          <div className="text-center">

            <div className={`
              flex items-center justify-center
              gap-2 text-xs font-semibold
              uppercase tracking-widest
              ${
                totalAwarded > 0
                  ? "text-primary"
                  : "text-muted"
              }
            `}>
              <Zap size={16} />
              Experience earned
            </div>

            <p
              aria-label={
                `${totalAwarded} experience points earned`
              }
              className={`
                mt-3 text-4xl font-bold
                tracking-tight tabular-nums
                sm:text-5xl
                ${
                  totalAwarded > 0
                    ? "text-primary"
                    : "text-muted"
                }
              `}
            >
              +<XPCounter value={totalAwarded} />

              <span className="
                ml-1.5 text-xl
                font-semibold sm:text-2xl
              ">
                XP
              </span>
            </p>

            <p className="
              mt-2 text-xs text-muted
            ">
              {totalAwarded > 0
                ? "Added to your total experience"
                : "No experience earned this challenge"}
            </p>

          </div>

          {/* REWARD BREAKDOWN */}

          <div className="
            mt-5 space-y-3
            border-t border-border/60 pt-4
            text-sm
          ">

            <div className="
              flex items-center justify-between
              gap-3
            ">
              <span className="text-muted">
                Challenge reward
              </span>

              <span className="
                font-semibold tabular-nums
              ">
                +{session.xpEarned.toLocaleString(
                  "en-GB"
                )} XP
              </span>
            </div>

            {completionBonus > 0 && (
              <motion.div
                variants={itemVariants}
                className="
                  flex items-center
                  justify-between gap-3
                "
              >
                <span className="
                  flex items-center gap-2
                  text-muted
                ">
                  <CheckCircle2
                    size={14}
                    className="text-primary"
                  />
                  Daily completion
                </span>

                <span className="
                  font-semibold tabular-nums
                  text-primary
                ">
                  +{completionBonus.toLocaleString(
                    "en-GB"
                  )} XP
                </span>
              </motion.div>
            )}

            {perfectBonus > 0 && (
              <motion.div
                variants={itemVariants}
                className="
                  flex items-center
                  justify-between gap-3
                "
              >
                <span className="
                  flex items-center gap-2
                  text-muted
                ">
                  <Sparkles
                    size={14}
                    className="text-amber-400"
                  />
                  Perfect daily
                </span>

                <span className="
                  font-semibold tabular-nums
                  text-amber-400
                ">
                  +{perfectBonus.toLocaleString(
                    "en-GB"
                  )} XP
                </span>
              </motion.div>
            )}

          </div>

        </motion.div>

        {/* TITLE ACHIEVEMENTS */}

        {newlyUnlockedTitles.length > 0 && (
          <motion.div
            variants={itemVariants}
            className="
              relative mt-5 overflow-hidden
              rounded-xl border
              border-amber-500/25
              bg-amber-500/5 p-4 sm:p-5
            "
          >

            <div className="
              flex items-center gap-4
            ">

              <motion.div
                initial={
                  reducedMotion
                    ? false
                    : {
                        scale: 0,
                        rotate: -20,
                      }
                }
                animate={{
                  scale: 1,
                  rotate: 0,
                }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : {
                        type: "spring",
                        stiffness: 250,
                        damping: 15,
                        delay: 0.65,
                      }
                }
                className="
                  flex size-12 shrink-0
                  items-center justify-center
                  rounded-xl border
                  border-amber-500/20
                  bg-amber-500/10
                  text-amber-400
                "
              >
                <Award size={27} />
              </motion.div>

              <div className="min-w-0 flex-1">

                <p className="
                  text-[10px] font-bold
                  uppercase tracking-wider
                  text-amber-400/70
                ">
                  Achievement unlocked
                </p>

                <h3 className="
                  mt-1 text-sm font-semibold
                  text-amber-400
                ">
                  {newlyUnlockedTitles.length === 1
                    ? "New title unlocked!"
                    : `${
                        newlyUnlockedTitles.length
                      } titles unlocked!`}
                </h3>

                <p className="
                  mt-1 text-xs text-muted
                ">
                  Customise your player profile.
                </p>

              </div>

              <Link
                href="/account/titles"
                aria-label="View your title collection"
                className="
                  flex size-9 shrink-0
                  items-center justify-center
                  rounded-lg text-amber-400
                  transition-colors
                  hover:bg-amber-500/10
                "
              >
                <ChevronRight size={20} />
              </Link>

            </div>

          </motion.div>
        )}

        {/* RETURN TO CHALLENGES */}

        <motion.div
          variants={itemVariants}
          whileTap={
            reducedMotion
              ? undefined
              : { scale: 0.98 }
          }
          className="mt-6"
        >

          <Link
            href="/play"
            className="
              group flex w-full
              items-center justify-center
              gap-2 rounded-xl bg-primary
              px-4 py-3.5 text-sm
              font-semibold text-background
              transition-colors
              hover:bg-primary-hover
            "
          >
            Back to daily challenges

            <ArrowRight
              size={17}
              className="
                transition-transform
                motion-safe:group-hover:translate-x-1
              "
            />
          </Link>

        </motion.div>

      </div>

    </motion.section>
  );
}

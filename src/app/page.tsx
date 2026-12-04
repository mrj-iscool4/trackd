"use client";

import Link from "next/link";


import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  AudioLines,
  ArrowRight,
  ArrowUpRight,
  Headphones,
  Search,
  Zap,
  Trophy,
  Crown,
  CalendarDays,
  Play,
  Target,
  ChartNoAxesColumnIncreasing,
} from "lucide-react";

import { siteConfig } from "@/config/site";
import AdLayout from "@/components/ads/AdLayout";
import HeroCarousel from "@/components/ads/HeroCarousel";

// =========================================
// CONFIGURATION
// =========================================

const WAVEFORM = Array.from(
  { length: 64 },
  (_, index) => ({
    height:
      12 +
      Math.abs(
        Math.sin(index * 1.37) *
        Math.cos(index * 0.16)
      ) * 115,

    duration: 1.4 + (index % 7) * 0.15,

    delay: index * 0.045,
  })
);

const FEATURES = [
  {
    icon: CalendarDays,
    title: "New challenges, every day.",
    description:
      "A fresh selection of mystery tracks awaits you every day.",
  },
  {
    icon: Target,
    title: "Six levels of difficulty.",
    description:
      "From familiar favourites to fractions of a second.",
  },
  {
    icon: Trophy,
    title: "Play competitively.",
    description:
      "Earn experience and climb the global leaderboards.",
  },
];

const STEPS = [
  {
    number: "01",
    icon: Headphones,
    title: "Listen",
    description:
      "Play a short audio clip from the mystery song.",
  },
  {
    number: "02",
    icon: Search,
    title: "Guess",
    description:
      "Search for the song and submit your answer. Each unsuccessful attempt unlocks a longer clip.",
  },
  {
    number: "03",
    icon: Zap,
    title: "Earn",
    description:
      "Identify the song, collect XP and climb the rankings.",
  },
];

// =========================================
// HERO WAVEFORM
// =========================================

function HeroWaveform() {
  const reducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="
        pointer-events-none absolute
        inset-y-0 right-0 hidden w-[52%]
        items-center justify-center
        overflow-hidden lg:flex
      "
    >
      {/* Background glow */}

      <div
        className="
          absolute size-80 rounded-full
          bg-primary/[0.07] blur-[90px]
        "
      />

      {/* Decorative rings */}

      {[180, 240, 300, 360, 420].map((size) => (
        <div
          key={size}
          className="
            absolute rounded-full
            border border-primary/[0.055]
          "
          style={{
            width: size,
            height: size,
          }}
        />
      ))}

      {/* Centre line */}

      <div className="
        absolute inset-x-8 top-1/2
        h-px bg-primary/10
      " />

      {/* Animated bars */}

      <div className="
        relative flex h-44 w-full
        items-center justify-center
        gap-[3px] px-8 xl:gap-1
      ">
        {WAVEFORM.map((bar, index) => (
          <motion.span
            key={index}
            initial={false}
            animate={
              reducedMotion
                ? undefined
                : {
                    scaleY: [0.45, 1, 0.65, 0.45],
                    opacity: [0.3, 0.85, 0.5, 0.3],
                  }
            }
            transition={{
              duration: bar.duration,
              delay: bar.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="
              min-w-[2px] max-w-[4px]
              flex-1 rounded-full bg-primary
            "
            style={{
              height: bar.height,
              opacity: 0.5,
            }}
          />
        ))}
      </div>
    </div>
  );
}

// =========================================
// HOMEPAGE
// =========================================

export default function Home() {
  const reducedMotion = useReducedMotion();

  const containerVariants = {
    hidden: {
      opacity: 0,
    },

    visible: {
      opacity: 1,

      transition: {
        staggerChildren:
          reducedMotion ? 0 : 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: {
      opacity: 0,
      y: reducedMotion ? 0 : 12,
    },

    visible: {
      opacity: 1,
      y: 0,

      transition: {
        duration: reducedMotion ? 0 : 0.45,
      },
    },
  };

  return (
    <AdLayout>
      <motion.div
        variants={containerVariants}
        initial={reducedMotion ? false : "hidden"}
        animate="visible"
        className="
          relative isolate mx-auto
          w-full max-w-[1400px] flex-1
          space-y-10 px-4 pb-16 pt-6
          sm:px-8 sm:pt-8
          lg:space-y-12
        "
      >

        {/* Ambient background */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            inset-x-0 top-0 -z-10 h-96
          "
          style={{
            background:
              "radial-gradient(ellipse at 50% 0%, #24e26307, transparent 70%)",
          }}
        />

        {/* =================================
            HERO BANNER
        ================================= */}

        <motion.section variants={itemVariants}>
          <HeroCarousel>
            <div className="relative isolate h-full overflow-hidden bg-surface">

              {/* Subtle background gradient */}

              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10"
                style={{
                  background:
                    "linear-gradient(115deg, #24e26306 0%, transparent 50%, #24e2630b 100%)",
                }}
              />

              <HeroWaveform />

              <div className="
                relative z-10 px-7 py-10
                sm:px-10 sm:py-12
                lg:max-w-[58%] lg:px-12 lg:py-14
              ">

                {/* Brand */}

                <div className="
                  mb-7 flex items-center gap-2.5
                ">
                  <AudioLines
                    size={29}
                    strokeWidth={2.8}
                    className="text-primary"
                  />

                  <span className="
                    text-3xl font-bold
                    lowercase tracking-tighter
                  ">
                    {siteConfig.name}
                  </span>
                </div>

                {/* Hero title */}

                <h1 className="
                  text-3xl font-bold leading-[1.15]
                  tracking-tight sm:text-4xl
                  lg:text-5xl
                ">
                  Think you know
                  <br />
                  <span className="text-primary">
                    your music?
                  </span>
                </h1>

                <p className="
                  mt-4 max-w-md text-sm
                  leading-relaxed text-muted
                  sm:text-base
                ">
                  Put your music knowledge to the test.
                  Identify mystery tracks, earn experience
                  and compete for the top spot.
                </p>

                {/* Hero actions */}

                <div className="
                  mt-7 flex flex-wrap
                  items-center gap-3
                ">
                  <motion.div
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
                  >
                    <Link
                      href="/play"
                      className="
                        inline-flex items-center
                        justify-center gap-2
                        rounded-lg bg-primary
                        px-5 py-3 text-sm
                        font-semibold text-background
                        transition-colors
                        hover:bg-primary-hover
                      "
                    >
                      <Play
                        size={16}
                        fill="currentColor"
                      />

                      Play challenges

                      <ArrowRight size={16} />
                    </Link>
                  </motion.div>

                  <motion.div
                    whileTap={
                      reducedMotion
                        ? undefined
                        : { scale: 0.97 }
                    }
                  >
                    <a
                      href="#how-to-play"
                      className="
                        inline-flex items-center
                        justify-center rounded-lg
                        border border-border
                        bg-background/50
                        px-5 py-3 text-sm
                        font-medium text-muted
                        transition-colors
                        hover:bg-surface-hover
                        hover:text-foreground
                      "
                    >
                      How to play
                    </a>
                  </motion.div>
                </div>

                <div className="
                  mt-7 flex flex-wrap items-center
                  gap-x-5 gap-y-2
                  text-xs text-subtle
                ">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays size={13} />
                    Daily challenges
                  </span>

                  <span className="flex items-center gap-1.5">
                    <Headphones size={13} />
                    Six difficulties
                  </span>

                  <span className="flex items-center gap-1.5">
                    <Trophy size={13} />
                    Global rankings
                  </span>
                </div>

              </div>

            </div>
          </HeroCarousel>
        </motion.section>

        {/* =================================
            PLATFORM OVERVIEW
        ================================= */}

        <motion.section
          variants={itemVariants}
          className="
            grid grid-cols-1 gap-3
            sm:grid-cols-3
          "
        >
          {FEATURES.map((feature) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.title}
                whileHover={
                  reducedMotion
                    ? undefined
                    : { y: -3 }
                }
                className="
                  group flex items-start gap-4
                  rounded-xl border border-border
                  bg-surface p-5
                  transition-colors
                  hover:border-primary/20
                "
              >
                <div className="
                  flex size-10 shrink-0
                  items-center justify-center
                  rounded-lg border
                  border-primary/10
                  bg-primary-muted text-primary
                ">
                  <Icon
                    size={19}
                    strokeWidth={1.8}
                  />
                </div>

                <div className="min-w-0">
                  <h2 className="
                    text-sm font-semibold
                    tracking-tight
                  ">
                    {feature.title}
                  </h2>

                  <p className="
                    mt-1.5 text-xs leading-relaxed
                    text-muted
                  ">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.section>

        {/* =================================
            DAILY CHALLENGES
        ================================= */}

        <motion.section
          variants={itemVariants}
          className="space-y-5"
        >

          {/* Section header */}

          <div className="
            flex flex-wrap items-end
            justify-between gap-3
          ">
            <div>
              <h2 className="
                text-xl font-semibold
                tracking-tight
              ">
                Daily challenges
              </h2>

              <p className="mt-1.5 text-sm text-muted">
                Find your difficulty. Test your knowledge.
              </p>
            </div>

            <Link
              href="/play"
              className="
                group inline-flex items-center
                gap-1.5 text-xs font-medium
                text-primary transition-colors
                hover:text-primary-hover
              "
            >
              View all challenges

              <ArrowRight
                size={14}
                className="
                  transition-transform
                  motion-safe:group-hover:translate-x-1
                "
              />
            </Link>
          </div>

          {/* Challenge preview */}

          <ChallengeCards />

        </motion.section>

        {/* =================================
            COMPETITIVE PLAY
        ================================= */}

        <motion.section
          variants={itemVariants}
          className="space-y-5"
        >
          <div>
            <h2 className="
              text-xl font-semibold tracking-tight
            ">
              Take it to the next level.
            </h2>

            <p className="mt-1.5 text-sm text-muted">
              Make every guess count.
            </p>
          </div>

          <div className="
            grid grid-cols-1 gap-4
            md:grid-cols-2
          ">

            {/* Leaderboard */}

            <motion.div
              whileHover={
                reducedMotion
                  ? undefined
                  : { y: -3 }
              }
            >
              <Link
                href="/leaderboards"
                className="
                  group relative isolate flex
                  h-full overflow-hidden
                  rounded-xl border border-border
                  bg-surface p-6
                  transition-colors
                  hover:border-primary/30
                "
              >

                <ChartNoAxesColumnIncreasing
                  aria-hidden="true"
                  size={135}
                  strokeWidth={0.75}
                  className="
                    pointer-events-none absolute
                    -bottom-5 -right-3 -z-10
                    rotate-[-12deg] text-primary/[0.055]
                  "
                />

                <div>
                  <div className="
                    flex size-11 items-center
                    justify-center rounded-xl
                    border border-primary/15
                    bg-primary-muted text-primary
                  ">
                    <Trophy
                      size={21}
                      strokeWidth={1.8}
                    />
                  </div>

                  <h3 className="
                    mt-4 text-lg font-semibold
                    tracking-tight
                  ">
                    Global leaderboard
                  </h3>

                  <p className="
                    mt-2 max-w-sm text-sm
                    leading-relaxed text-muted
                  ">
                    Compete against other players,
                    earn experience and establish
                    yourself among the best.
                  </p>

                  <div className="
                    mt-5 flex items-center gap-2
                    text-xs font-medium text-primary
                  ">
                    Explore rankings

                    <ArrowRight
                      size={14}
                      className="
                        transition-transform
                        motion-safe:group-hover:translate-x-1
                      "
                    />
                  </div>
                </div>

                <ArrowUpRight
                  size={17}
                  className="
                    ml-auto shrink-0 text-subtle
                    transition-colors
                    group-hover:text-primary
                  "
                />

              </Link>
            </motion.div>

            {/* Competitive seasons */}

            <motion.div
              whileHover={
                reducedMotion
                  ? undefined
                  : { y: -3 }
              }
            >
              <Link
                href="/seasons"
                className="
                  group relative isolate flex
                  h-full overflow-hidden
                  rounded-xl border border-border
                  bg-surface p-6
                  transition-colors
                  hover:border-amber-500/30
                "
              >

                <Crown
                  aria-hidden="true"
                  size={145}
                  strokeWidth={0.65}
                  className="
                    pointer-events-none absolute
                    -bottom-6 -right-5 -z-10
                    rotate-[-15deg]
                    text-amber-400/[0.055]
                  "
                />

                <div>
                  <div className="
                    flex size-11 items-center
                    justify-center rounded-xl
                    border border-amber-500/15
                    bg-amber-500/10
                    text-amber-400
                  ">
                    <Crown
                      size={21}
                      strokeWidth={1.8}
                    />
                  </div>

                  <h3 className="
                    mt-4 text-lg font-semibold
                    tracking-tight
                  ">
                    Competitive seasons
                  </h3>

                  <p className="
                    mt-2 max-w-sm text-sm
                    leading-relaxed text-muted
                  ">
                    Compete throughout the season
                    and earn exclusive titles and
                    competitive rewards.
                  </p>

                  <div className="
                    mt-5 flex items-center gap-2
                    text-xs font-medium
                    text-amber-400
                  ">
                    Explore seasons

                    <ArrowRight
                      size={14}
                      className="
                        transition-transform
                        motion-safe:group-hover:translate-x-1
                      "
                    />
                  </div>
                </div>

                <ArrowUpRight
                  size={17}
                  className="
                    ml-auto shrink-0 text-subtle
                    transition-colors
                    group-hover:text-amber-400
                  "
                />

              </Link>
            </motion.div>

          </div>
        </motion.section>

        {/* =================================
            HOW TO PLAY
        ================================= */}

        <motion.section
          id="how-to-play"
          variants={itemVariants}
          className="
            scroll-mt-24 space-y-6
            border-t border-border pt-10
          "
        >

          <div>
            <h2 className="
              text-xl font-semibold tracking-tight
            ">
              How to play
            </h2>

            <p className="mt-1.5 text-sm text-muted">
              Three simple steps to get started.
            </p>
          </div>

          <div className="
            grid grid-cols-1 gap-6
            sm:grid-cols-3 sm:gap-8
          ">

            {STEPS.map((step) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.number}
                  className="relative"
                >

                  <div className="
                    mb-4 flex items-center gap-3
                  ">
                    <div className="
                      flex size-11 items-center
                      justify-center rounded-xl
                      border border-border
                      bg-surface text-primary
                    ">
                      <Icon
                        size={21}
                        strokeWidth={1.8}
                      />
                    </div>

                    <span className="
                      text-xs font-medium
                      tabular-nums text-subtle
                    ">
                      STEP {step.number}
                    </span>
                  </div>

                  <h3 className="
                    text-base font-semibold
                  ">
                    {step.title}
                  </h3>

                  <p className="
                    mt-2 max-w-xs text-sm
                    leading-relaxed text-muted
                  ">
                    {step.description}
                  </p>

                </div>
              );
            })}

          </div>

        </motion.section>

        {/* =================================
            FINAL CALL TO ACTION
        ================================= */}

        <motion.section
          variants={itemVariants}
          className="
            flex flex-col items-start
            justify-between gap-5
            rounded-xl border border-border
            bg-surface p-6
            sm:flex-row sm:items-center
          "
        >

          <div className="flex items-center gap-4">

            <div className="
              hidden size-12 shrink-0
              items-center justify-center
              rounded-xl bg-primary-muted
              text-primary sm:flex
            ">
              <AudioLines size={25} />
            </div>

            <div>
              <h2 className="
                font-semibold tracking-tight
              ">
                Ready to test your knowledge?
              </h2>

              <p className="
                mt-1 text-sm text-muted
              ">
                Your next challenge is one click away.
              </p>
            </div>

          </div>

          <Link
            href="/play"
            className="
              group inline-flex shrink-0
              items-center justify-center
              gap-2 rounded-lg bg-primary
              px-5 py-3 text-sm
              font-semibold text-background
              transition-colors
              hover:bg-primary-hover
            "
          >
            Get started

            <ArrowRight
              size={16}
              className="
                transition-transform
                motion-safe:group-hover:translate-x-1
              "
            />
          </Link>

        </motion.section>

      </motion.div>
    </AdLayout>
  );
}

// =========================================
// DAILY CHALLENGE CARDS
// =========================================

function ChallengeCards() {
  const reducedMotion = useReducedMotion();

  const difficulties = [
    {
      id: "easy",
      name: "Easy",
      duration: "5s",
      xp: 50,
      color: "#24E263",
    },
    {
      id: "medium",
      name: "Medium",
      duration: "3s",
      xp: 100,
      color: "#60A5FA",
    },
    {
      id: "hard",
      name: "Hard",
      duration: "2s",
      xp: 200,
      color: "#FBBF24",
    },
    {
      id: "expert",
      name: "Expert",
      duration: "1s",
      xp: 350,
      color: "#FB923C",
    },
    {
      id: "impossible",
      name: "Impossible",
      duration: "0.5s",
      xp: 500,
      color: "#F87171",
    },
    {
      id: "grandmaster",
      name: "Grandmaster",
      duration: "0.25s",
      xp: 1000,
      color: "#C084FC",
    },
  ];

  return (
    <div className="
      grid grid-cols-2 gap-3
      md:grid-cols-3
      xl:grid-cols-6
    ">
      {difficulties.map((difficulty, index) => (
        <motion.div
          key={difficulty.id}
          initial={
            reducedMotion
              ? false
              : { opacity: 0, y: 10 }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: reducedMotion ? 0 : 0.35,
            delay: reducedMotion ? 0 : index * 0.05,
          }}
          whileHover={
            reducedMotion
              ? undefined
              : { y: -4 }
          }
          whileTap={
            reducedMotion
              ? undefined
              : { scale: 0.98 }
          }
        >
          <Link
            href={`/play/${difficulty.id}`}
            className="
              group block h-full rounded-xl
              border border-border
              bg-surface p-4
              transition-colors
              hover:bg-surface-hover
            "
          >

            {/* Card icon */}

            <div className="
              flex items-center justify-between
            ">
              <div
                className="
                  flex size-10 items-center
                  justify-center rounded-lg border
                "
                style={{
                  color: difficulty.color,
                  backgroundColor:
                    `${difficulty.color}0D`,
                  borderColor:
                    `${difficulty.color}20`,
                }}
              >
                {difficulty.id === "grandmaster" ? (
                  <Crown size={21} />
                ) : (
                  <AudioLines size={21} />
                )}
              </div>

              <ArrowUpRight
                size={14}
                className="
                  text-subtle transition-colors
                  group-hover:text-foreground
                "
              />
            </div>

            {/* Difficulty name */}

            <h3
              className="
                mt-4 text-sm font-semibold
              "
              style={{
                color: difficulty.color,
              }}
            >
              {difficulty.name}
            </h3>

            <p className="
              mt-1 text-[11px] text-muted
            ">
              {difficulty.duration} starting clip
            </p>

            {/* Reward */}

            <div className="
              mt-4 flex items-center gap-1.5
              border-t border-border pt-3
              text-xs font-medium text-muted
            ">
              <Zap
                size={13}
                style={{
                  color: difficulty.color,
                }}
              />

              {difficulty.xp.toLocaleString("en-GB")} XP
            </div>

          </Link>
        </motion.div>
      ))}
    </div>
  );
}

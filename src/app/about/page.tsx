
import type { Metadata } from "next";

import Link from "next/link";

import {
  AudioLines,
  ArrowLeft,
  ArrowRight,
  Headphones,
  CalendarDays,
  Trophy,
  ShieldCheck,
  Target,
  Music2,
  Sparkles,
  Zap,
  Crown,
  Mail,
  Code2,
} from "lucide-react";

import { siteConfig } from "@/config/site";
import { legalConfig } from "@/config/legal";

// =========================================
// METADATA
// =========================================

export const metadata: Metadata = {
  title: "About Trackd",
  description:
    "Discover Trackd, a daily music guessing game combining music knowledge, progression and competitive challenges.",
};

// =========================================
// CONFIGURATION
// =========================================

const WAVEFORM = Array.from(
  { length: 64 },
  (_, index) => ({
    height:
      10 +
      Math.abs(
        Math.sin(index * 1.37) *
        Math.cos(index * 0.16)
      ) * 100,

    delay: index * 0.045,

    duration: 1.4 + (index % 7) * 0.15,
  })
);

const STATISTICS = [
  {
    icon: Target,
    value: "6",
    label: "Difficulty levels",
  },
  {
    icon: Headphones,
    value: "6",
    label: "Attempts per challenge",
  },
  {
    icon: CalendarDays,
    value: "Daily",
    label: "Fresh challenges",
  },
];

const FEATURES = [
  {
    icon: Music2,
    title: "Music first.",
    description:
      "Trackd puts listening at the centre of the experience. Every challenge is an opportunity to revisit familiar favourites and discover something new.",
  },
  {
    icon: Trophy,
    title: "Competitive by design.",
    description:
      "Earn experience, improve your statistics and compete through global leaderboards and competitive seasons.",
  },
  {
    icon: ShieldCheck,
    title: "Fair play matters.",
    description:
      "We aim to maintain a fair competitive environment through server-side validation, moderation and gameplay integrity controls.",
  },
  {
    icon: Sparkles,
    title: "Always evolving.",
    description:
      "Trackd is actively developed with a focus on performance, accessibility, reliability and meaningful gameplay improvements.",
  },
];

const PROGRESSION = [
  {
    icon: Zap,
    title: "Experience",
    description:
      "Earn XP by successfully completing challenges.",
  },
  {
    icon: Trophy,
    title: "Rankings",
    description:
      "Compare your performance through competitive leaderboards.",
  },
  {
    icon: Crown,
    title: "Achievements",
    description:
      "Unlock titles and recognition through your accomplishments.",
  },
];

// =========================================
// ABOUT PAGE
// =========================================

export default function AboutPage() {
  return (
    <div className="
      relative isolate mx-auto
      w-full max-w-[1200px]
      space-y-10 px-5 pb-16 pt-8
      sm:px-8 lg:space-y-12
    ">

      {/* NAVIGATION */}

      <Link
        href="/"
        className="
          group inline-flex items-center
          gap-2 text-sm text-muted
          transition-colors
          hover:text-foreground
        "
      >
        <ArrowLeft
          size={16}
          className="
            transition-transform
            motion-safe:group-hover:-translate-x-1
          "
        />

        Back to home
      </Link>

      {/* =================================
          HERO
      ================================= */}

      <section className="
        relative isolate overflow-hidden
        rounded-2xl border border-border
        bg-surface px-6 py-12
        text-center sm:px-12 sm:py-16
      ">

        {/* Ambient glow */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            inset-0 -z-10
          "
          style={{
            background:
              "radial-gradient(ellipse at 50% 0%, #24e2630d, transparent 75%)",
          }}
        />

        {/* Brand */}

        <div className="
          flex items-center justify-center
          gap-3
        ">
          <AudioLines
            size={38}
            strokeWidth={2.8}
            className="text-primary"
          />

          <span className="
            text-4xl font-bold lowercase
            tracking-tighter sm:text-5xl
          ">
            {siteConfig.name}
          </span>
        </div>

        <h1 className="
          mx-auto mt-7 max-w-2xl
          text-3xl font-bold leading-tight
          tracking-tight sm:text-5xl
        ">
          Music. Knowledge.
          <br />

          <span className="text-primary">
            Competition.
          </span>
        </h1>

        <p className="
          mx-auto mt-5 max-w-lg
          text-sm leading-relaxed
          text-muted sm:text-base
        ">
          Built for people who love music
          and enjoy a challenge.
        </p>

        {/* Decorative waveform */}

        <div
          aria-hidden="true"
          className="
            relative mx-auto mt-8
            flex h-32 max-w-2xl
            items-center justify-center
            gap-[3px] overflow-hidden
          "
        >

          <div className="
            absolute inset-x-0 top-1/2
            h-px bg-primary/10
          " />

          {WAVEFORM.map((bar, index) => (
            <span
              key={index}
              className="
                relative min-w-0 max-w-1
                flex-1 rounded-full bg-primary/60
                motion-safe:animate-pulse
              "
              style={{
                height: bar.height,
                animationDelay: `${bar.delay}s`,
                animationDuration: `${bar.duration}s`,
              }}
            />
          ))}

        </div>

        <div className="
          mt-5 flex flex-wrap
          items-center justify-center gap-3
        ">

          <Link
            href="/play"
            className="
              group inline-flex items-center
              justify-center gap-2
              rounded-lg bg-primary
              px-5 py-3 text-sm font-semibold
              text-background transition-colors
              hover:bg-primary-hover
            "
          >
            Explore challenges

            <ArrowRight
              size={16}
              className="
                transition-transform
                motion-safe:group-hover:translate-x-1
              "
            />
          </Link>

          <Link
            href="/leaderboards"
            className="
              inline-flex items-center
              justify-center rounded-lg
              border border-border
              bg-background/50 px-5 py-3
              text-sm font-medium text-muted
              transition-colors
              hover:bg-surface-hover
              hover:text-foreground
            "
          >
            View leaderboards
          </Link>

        </div>

      </section>

      {/* =================================
          PLATFORM STATISTICS
      ================================= */}

      <section className="
        grid grid-cols-3 gap-2
        sm:gap-4
      ">
        {STATISTICS.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="
                rounded-xl border border-border
                bg-surface p-4 text-center
                sm:p-6
              "
            >
              <Icon
                size={22}
                strokeWidth={1.8}
                className="mx-auto text-primary"
              />

              <p className="
                mt-3 text-2xl font-bold
                tracking-tight sm:text-3xl
              ">
                {stat.value}
              </p>

              <p className="
                mt-1 text-[11px] leading-relaxed
                text-muted sm:text-xs
              ">
                {stat.label}
              </p>

            </div>
          );
        })}
      </section>

      {/* =================================
          OUR PURPOSE
      ================================= */}

      <section className="
        grid grid-cols-1 items-start
        gap-6 border-b border-border pb-10
        md:grid-cols-[1fr_2fr]
      ">

        <div>

          <p className="
            text-xs font-semibold uppercase
            tracking-widest text-primary
          ">
            Our purpose
          </p>

          <h2 className="
            mt-3 text-2xl font-semibold
            tracking-tight sm:text-3xl
          ">
            A new way to experience music.
          </h2>

        </div>

        <div className="
          space-y-4 text-sm
          leading-7 text-muted
        ">

          <p>
            Trackd brings music discovery
            and competitive gaming together
            through a simple daily challenge:
            identify the song before you
            run out of attempts.
          </p>

          <p>
            Whether you recognise a track
            from its opening notes or need
            a few more seconds to figure it
            out, Trackd offers six difficulty
            levels to test your knowledge
            and listening skills.
          </p>

          <p>
            Our aim is to create an experience
            that is easy to pick up, rewarding
            to master and enjoyable to return
            to every day.
          </p>

        </div>

      </section>

      {/* =================================
          PLATFORM VALUES
      ================================= */}

      <section className="space-y-5">

        <div>
          <h2 className="
            text-xl font-semibold tracking-tight
          ">
            What makes Trackd different?
          </h2>

          <p className="mt-2 text-sm text-muted">
            The principles behind our platform.
          </p>
        </div>

        <div className="
          grid grid-cols-1 gap-4
          sm:grid-cols-2
        ">

          {FEATURES.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="
                  rounded-xl border border-border
                  bg-surface p-6
                  transition-colors
                  hover:border-primary/20
                "
              >

                <div className="
                  flex size-11 items-center
                  justify-center rounded-xl
                  border border-primary/10
                  bg-primary-muted text-primary
                ">
                  <Icon
                    size={21}
                    strokeWidth={1.8}
                  />
                </div>

                <h3 className="
                  mt-4 text-base font-semibold
                ">
                  {feature.title}
                </h3>

                <p className="
                  mt-2 text-sm leading-relaxed
                  text-muted
                ">
                  {feature.description}
                </p>

              </div>
            );
          })}

        </div>

      </section>

      {/* =================================
          PROGRESSION
      ================================= */}

      <section className="
        rounded-2xl border border-border
        bg-surface p-6 sm:p-8
      ">

        <h2 className="
          text-xl font-semibold tracking-tight
        ">
          Every guess counts.
        </h2>

        <p className="
          mt-2 max-w-xl text-sm
          leading-relaxed text-muted
        ">
          Your journey is more than a single
          daily challenge. Build your experience,
          improve your performance and earn
          recognition over time.
        </p>

        <div className="
          mt-7 grid grid-cols-1 gap-6
          sm:grid-cols-3
        ">

          {PROGRESSION.map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.title}>

                <Icon
                  size={23}
                  strokeWidth={1.8}
                  className="text-primary"
                />

                <h3 className="
                  mt-3 text-sm font-semibold
                ">
                  {item.title}
                </h3>

                <p className="
                  mt-2 text-xs leading-relaxed
                  text-muted
                ">
                  {item.description}
                </p>

              </div>
            );
          })}

        </div>

      </section>

      {/* =================================
          DEVELOPMENT
      ================================= */}

      <section className="
        flex items-start gap-4
        rounded-xl border border-border
        bg-surface p-6
      ">

        <div className="
          flex size-11 shrink-0 items-center
          justify-center rounded-xl
          bg-primary-muted text-primary
        ">
          <Code2 size={22} />
        </div>

        <div>

          <h2 className="
            text-base font-semibold
          ">
            Independently developed.
          </h2>

          <p className="
            mt-2 text-sm leading-relaxed
            text-muted
          ">
            Trackd is an independent project
            operated by {legalConfig.operatorName}
            in the United Kingdom.
            The platform is currently undergoing
            active development and certain
            features may be restricted during
            testing.
          </p>

          <p className="
            mt-3 text-sm leading-relaxed
            text-muted
          ">
            We welcome feedback, suggestions
            and reports that help improve
            the Trackd experience.
          </p>

          <Link
            href="/contact"
            className="
              mt-4 inline-flex items-center
              gap-2 text-xs font-medium
              text-primary hover:underline
            "
          >
            <Mail size={14} />

            Get in touch
          </Link>

        </div>

      </section>

      {/* =================================
          MUSIC ATTRIBUTION
      ================================= */}

      <section className="
        border-t border-border pt-8
      ">

        <h2 className="
          text-base font-semibold
        ">
          Music and attribution
        </h2>

        <p className="
          mt-3 max-w-3xl text-sm
          leading-7 text-muted
        ">
          Trackd currently integrates third-party
          music catalogue services, including
          Deezer, during development. Music,
          album artwork and related materials
          belong to their respective rights
          holders.
        </p>

        <p className="
          mt-3 max-w-3xl text-sm
          leading-7 text-muted
        ">
          Trackd is an independent platform
          and is not affiliated with or
          endorsed by Deezer or the artists
          featured within its catalogue.
        </p>

        <a
          href="https://www.deezer.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="
            mt-4 inline-block text-xs
            font-medium text-primary
            hover:underline
          "
        >
          Visit Deezer
        </a>

      </section>

      {/* =================================
          CALL TO ACTION
      ================================= */}

      <section className="
        flex flex-col items-start
        justify-between gap-5
        rounded-xl border border-border
        bg-surface p-6
        sm:flex-row sm:items-center
      ">

        <div>
          <h2 className="
            font-semibold tracking-tight
          ">
            Think you know your music?
          </h2>

          <p className="
            mt-1 text-sm text-muted
          ">
            Put your knowledge to the test.
          </p>
        </div>

        <Link
          href="/play"
          className="
            group inline-flex shrink-0
            items-center justify-center
            gap-2 rounded-lg bg-primary
            px-5 py-3 text-sm font-semibold
            text-background transition-colors
            hover:bg-primary-hover
          "
        >
          Explore challenges

          <ArrowRight
            size={16}
            className="
              transition-transform
              motion-safe:group-hover:translate-x-1
            "
          />
        </Link>

      </section>

    </div>
  );
}

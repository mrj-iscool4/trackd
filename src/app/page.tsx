import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, AudioLines, Crown, Headphones, Play, Search, Trophy, UsersRound, Zap } from "lucide-react";

import { getCurrentUser } from "@/lib/auth";
import AdLayout from "@/components/ads/AdLayout";
import HeroCarousel from "@/components/ads/HeroCarousel";

const difficulties = [
  { id: "easy", name: "Easy", duration: "5s", xp: 50, color: "#24E263" },
  { id: "medium", name: "Medium", duration: "3s", xp: 100, color: "#60A5FA" },
  { id: "hard", name: "Hard", duration: "2s", xp: 200, color: "#FBBF24" },
  { id: "expert", name: "Expert", duration: "1s", xp: 350, color: "#FB923C" },
  { id: "impossible", name: "Impossible", duration: "0.5s", xp: 500, color: "#F87171" },
  { id: "grandmaster", name: "Grandmaster", duration: "0.25s", xp: 1000, color: "#C084FC" },
] as const;

const discover = [
  { href: "/leaderboards", name: "Leaderboards", description: "See how you rank against other players.", icon: Trophy },
  { href: "/seasons", name: "Competitive seasons", description: "Compete for seasonal rewards.", icon: Crown },
  { href: "/community", name: "Community", description: "Connect with other Trackd players.", icon: UsersRound },
];

const steps = [
  { name: "Listen", description: "Play a short clip of the mystery track.", icon: Headphones },
  { name: "Guess", description: "Search for a song. Incorrect guesses unlock a longer clip.", icon: Search },
  { name: "Earn", description: "Identify the track to collect XP and climb the rankings.", icon: Zap },
];

const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

async function AccountSummary() {
  const user = await getCurrentUser();
  if (!user?.setupCompleted) return null;

  return (
    <Link href={`/profile/${user.username}`} className={`flex min-w-0 items-center gap-3 rounded-lg border border-border px-4 py-2.5 transition-colors hover:bg-surface ${focus}`}>
      <Zap size={16} className="shrink-0 text-primary" aria-hidden="true" />
      <div className="min-w-0">
        <p className="truncate text-xs text-muted">Your total XP</p>
        <p className="text-sm font-semibold tabular-nums">{user.xp.toLocaleString("en-GB")}</p>
      </div>
      <ArrowUpRight size={14} className="ml-2 shrink-0 text-muted" aria-hidden="true" />
    </Link>
  );
}

function DailyHero() {
  return (
    <div className="relative flex h-full min-h-[220px] flex-col justify-center overflow-hidden px-6 py-8 sm:px-9 sm:py-10 lg:min-h-[244px]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-6 hidden w-[35%] items-center justify-center gap-1.5 lg:flex">
        {[16, 26, 40, 66, 44, 84, 114, 76, 48, 92, 120, 70, 42, 24, 14].map((height, index) => (
          <span key={index} className="w-1.5 rounded-full bg-primary/25" style={{ height }} />
        ))}
      </div>
      <div className="relative max-w-xl lg:max-w-[64%]">
        <p className="mb-3 flex items-center gap-2 text-xs font-medium text-muted"><AudioLines size={16} className="text-primary" aria-hidden="true" /> Your daily music challenge</p>
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Think you know your music?</h2>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">Six difficulties. New mystery tracks every day. How many can you recognise?</p>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link href="/play" className={`inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-background transition-colors hover:bg-primary-hover ${focus}`}>
            <Play size={15} fill="currentColor" aria-hidden="true" /> Play today <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <a href="#how-to-play" className={`rounded text-sm font-medium text-muted transition-colors hover:text-foreground ${focus}`}>How to play</a>
        </div>
      </div>
    </div>
  );
}

function ChallengeCards() {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6">
      {difficulties.map((difficulty, index) => (
        <Link key={difficulty.id} href={`/play/${difficulty.id}`} className={`group flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-surface p-3.5 transition-colors hover:bg-surface-hover hover:border-subtle ${focus}`}>
          <div className="flex items-center justify-between gap-2">
            {difficulty.id === "grandmaster" ? <Crown size={20} style={{ color: difficulty.color }} aria-hidden="true" /> : <AudioLines size={20} style={{ color: difficulty.color }} aria-hidden="true" />}
            <ArrowUpRight size={14} className="text-muted group-hover:text-foreground" aria-hidden="true" />
          </div>
          <div>
            <h3 className="break-words text-sm font-semibold" style={{ color: difficulty.color }}>{difficulty.name}</h3>
            <p className="mt-1 text-xs text-muted">{difficulty.duration} starting clip</p>
          </div>
          <div className="flex items-center justify-between gap-1 text-xs text-muted">
            <span className="tabular-nums">{difficulty.xp.toLocaleString("en-GB")} XP</span>
            <span aria-hidden="true" className="flex h-3 items-end gap-0.5">
              {Array.from({ length: 6 }, (_, i) => <span key={i} className="w-0.5 rounded-sm bg-border" style={{ height: 3 + i * 1.5, backgroundColor: i <= index ? difficulty.color : undefined }} />)}
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <AdLayout>
      <div className="mx-auto w-full max-w-[1280px] space-y-8 px-4 pb-10 pt-4 sm:space-y-10 sm:px-8 sm:pt-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Home</h1>
            <p className="mt-1 text-sm text-muted">Listen. Guess. Compete.</p>
          </div>
          <Suspense fallback={null}><AccountSummary /></Suspense>
        </div>

        <HeroCarousel><DailyHero /></HeroCarousel>

        <section aria-labelledby="daily-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="daily-heading" className="text-lg font-semibold tracking-tight">Daily challenges</h2>
              <p className="mt-1 text-sm text-muted">Choose your difficulty and start guessing.</p>
            </div>
            <Link href="/play" className={`inline-flex items-center gap-1.5 rounded text-sm font-medium text-primary hover:text-primary-hover ${focus}`}>View all <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
          <ChallengeCards />
        </section>

        <section aria-labelledby="discover-heading" className="space-y-3 border-t border-border pt-6">
          <h2 id="discover-heading" className="text-lg font-semibold tracking-tight">Explore Trackd</h2>
          <div className="divide-y divide-border">
            {discover.map(({ href, name, description, icon: Icon }) => (
              <Link key={href} href={href} className={`group flex items-center gap-3 rounded-md py-3 transition-colors hover:bg-surface ${focus}`}>
                <Icon size={20} className="shrink-0 text-muted" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-medium">{name}</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">{description}</p>
                </div>
                <ArrowRight size={15} className="shrink-0 text-muted group-hover:text-primary" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>

        <section id="how-to-play" aria-labelledby="how-heading" className="scroll-mt-24 border-t border-border pt-6">
          <h2 id="how-heading" className="text-lg font-semibold tracking-tight">How to play</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-3">
            {steps.map(({ name, description, icon: Icon }) => (
              <div key={name} className="flex items-start gap-3">
                <Icon size={19} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
                <div><h3 className="text-sm font-medium">{name}</h3><p className="mt-1 text-xs leading-relaxed text-muted">{description}</p></div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdLayout>
  );
}

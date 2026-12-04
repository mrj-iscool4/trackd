import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, AudioLines, Crown, Play, Trophy, UsersRound, Zap } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import AdLayout from "@/components/ads/AdLayout";
import HeroCarousel from "@/components/ads/HeroCarousel";
import HomeHelp from "@/components/home/HomeHelp";
import ChristmasAnnouncement from "@/components/events/ChristmasAnnouncement";

const difficulties = [
  { id: "easy", name: "Easy", duration: "5s", xp: 50, color: "#24E263" },
  { id: "medium", name: "Medium", duration: "3s", xp: 100, color: "#60A5FA" },
  { id: "hard", name: "Hard", duration: "2s", xp: 200, color: "#FBBF24" },
  { id: "expert", name: "Expert", duration: "1s", xp: 350, color: "#FB923C" },
  { id: "impossible", name: "Impossible", duration: "0.5s", xp: 500, color: "#F87171" },
  { id: "grandmaster", name: "Grandmaster", duration: "0.25s", xp: 1000, color: "#C084FC" },
] as const;

const destinations = [
  { href: "/leaderboards", name: "Leaderboards", description: "See where you rank.", icon: Trophy },
  { href: "/seasons", name: "Competitive seasons", description: "Play for seasonal rewards.", icon: Crown },
  { href: "/community", name: "Community", description: "Meet other music fans.", icon: UsersRound },
  { href: "/hall-of-fame", name: "Hall of Fame", description: "Celebrate the best players.", icon: Trophy },
];

const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

async function AccountSummary() {
  const user = await getCurrentUser();
  if (!user?.setupCompleted) return null;
  return (
    <Link href={`/profile/${user.username}`} className={`group inline-flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-surface ${focus}`}>
      <Zap size={20} className="text-primary" aria-hidden="true" />
      <div><p className="text-xs text-muted">Total XP</p><p className="text-lg font-semibold tabular-nums">{user.xp.toLocaleString("en-GB")}</p></div>
      <ArrowUpRight size={15} className="ml-1 text-muted group-hover:text-primary" aria-hidden="true" />
    </Link>
  );
}

function RecordArtwork() {
  return (
    <svg viewBox="0 0 380 280" className="h-full w-full" aria-hidden="true" fill="none">
      <g transform="rotate(-12 205 140)">
        <rect x="26" y="40" width="204" height="204" rx="4" fill="#24E263" />
        <path d="M48 59H208M48 224H208" stroke="#101410" strokeOpacity=".26" />
        <text x="48" y="83" fill="#101410" fontSize="18" fontWeight="800" letterSpacing="-1">trackd.</text>
        {[24,40,68,38,82,106,76,48,24].map((height,i)=><rect key={i} x={49+i*13} y={151-height/2} width="7" height={height} rx="3.5" fill="#101410" />)}
        <circle cx="238" cy="144" r="112" fill="#101410" stroke="#394339" strokeWidth="2" />
        {[101,94,87,80,73,66,59].map(r=><circle key={r} cx="238" cy="144" r={r} stroke="#293029" strokeWidth="1.2" />)}
        <circle cx="238" cy="144" r="39" fill="#24E263" />
        <circle cx="238" cy="144" r="5" fill="#101410" />
      </g>
    </svg>
  );
}

function DailyHero() {
  return (
    <div className="relative isolate flex h-full min-h-[264px] items-center overflow-hidden bg-surface px-6 py-8 sm:px-9 lg:min-h-[280px]">
      <div className="relative z-10 w-full max-w-lg md:w-[60%]">
        <p className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary"><AudioLines size={17} aria-hidden="true" /> Daily music challenge</p>
        <h2 className="max-w-md text-3xl font-bold leading-[1.08] tracking-tight sm:text-4xl lg:text-[2.65rem]">Know the song?<br />Prove it.</h2>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted sm:text-base">Six mystery tracks. A fresh challenge every day.</p>
        <Link href="/play" className={`mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-background transition-colors hover:bg-primary-hover ${focus}`}><Play size={16} fill="currentColor" aria-hidden="true" /> Play today <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
      <div className="pointer-events-none absolute inset-y-3 right-0 hidden w-[43%] items-center justify-center md:flex lg:right-5"><RecordArtwork /></div>
    </div>
  );
}

function ChallengeCards() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 2xl:grid-cols-6 sm:gap-4">
      {difficulties.map((d, index) => (
        <Link key={d.id} href={`/play/${d.id}`} className={`group flex min-w-0 flex-col rounded-xl border border-border bg-surface p-3 transition-colors hover:border-subtle hover:bg-surface-hover sm:p-4 ${focus}`}>
          <div className="relative flex h-[76px] items-center justify-center overflow-hidden rounded-lg sm:h-[96px]" style={{ backgroundColor: `${d.color}0E` }}>
            <svg viewBox="0 0 160 68" className="h-full w-full max-w-[180px]" aria-hidden="true">
              {Array.from({length: 21}, (_, i) => {
                const height = 7 + Math.abs(Math.sin(i * 1.4 + index * .9) * Math.sin((i + 1) / 22 * Math.PI)) * 48;
                return <rect key={i} x={9+i*6.8} y={(68-height)/2} width="3.6" height={height} rx="1.8" fill={d.color} opacity={i%3===0 ? .55 : .9} />;
              })}
            </svg>
            {index === 5 && <Crown size={17} className="absolute right-2 top-2" style={{color:d.color}} aria-hidden="true" />}
          </div>
          <h3 className="mt-3 break-words text-base font-semibold tracking-tight sm:text-lg" style={{color:d.color}}>{d.name}</h3>
          <p className="mt-1 text-xs text-muted sm:text-sm">{d.duration} starting clip</p>
          <div className="mt-4 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1 text-xs font-medium tabular-nums text-muted sm:text-sm"><Zap size={14} style={{color:d.color}} aria-hidden="true" />{d.xp.toLocaleString("en-GB")} XP</span>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full transition-colors group-hover:bg-background" style={{backgroundColor:`${d.color}15`,color:d.color}}><Play size={14} fill="currentColor" aria-hidden="true" /></span>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <AdLayout>
      <div className="mx-auto w-full space-y-8 pb-10 pt-5 sm:space-y-10 sm:pt-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Discover</h1><p className="mt-1.5 text-sm text-muted sm:text-base">Your daily dose of music.</p></div>
          <Suspense fallback={null}><AccountSummary /></Suspense>
        </div>
        <ChristmasAnnouncement />
        <HeroCarousel><DailyHero /></HeroCarousel>
        <section aria-labelledby="daily-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><h2 id="daily-heading" className="text-xl font-semibold tracking-tight sm:text-2xl">Today&apos;s challenges</h2><p className="mt-1 text-sm text-muted">Pick a difficulty and start guessing.</p></div>
            <Link href="/play" className={`inline-flex items-center gap-2 rounded text-sm font-medium text-primary hover:text-primary-hover ${focus}`}>View all <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <ChallengeCards />
        </section>
        <section aria-labelledby="explore-heading" className="space-y-4">
          <h2 id="explore-heading" className="text-xl font-semibold tracking-tight sm:text-2xl">More on Trackd</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {destinations.map(({ href, name, description, icon: Icon }) => (
              <Link key={href} href={href} className={`group flex items-center gap-4 rounded-lg border border-border bg-surface px-4 py-4 transition-colors hover:bg-surface-hover ${focus}`}>
                <Icon size={23} className="shrink-0 text-primary" aria-hidden="true" /><div className="min-w-0 flex-1"><h3 className="text-sm font-semibold sm:text-base">{name}</h3><p className="mt-1 text-xs text-muted sm:text-sm">{description}</p></div><ArrowUpRight size={16} className="shrink-0 text-muted group-hover:text-primary" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
        <div id="how-to-play" className="flex scroll-mt-24 flex-wrap items-center justify-between gap-3 border-t border-border pt-4"><p className="text-sm text-muted">New to Trackd? Get familiar with the game.</p><HomeHelp /></div>
      </div>
    </AdLayout>
  );
}

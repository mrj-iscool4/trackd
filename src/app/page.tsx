import { Bell, AudioLines } from "lucide-react";

import Countdown from "@/components/home/Countdown";
import DevelopmentStatus from "@/components/home/DevelopmentStatus";

import { siteConfig } from "@/config/site";

export default function Home() {
  return (
    <div className="relative isolate flex flex-1 flex-col items-center px-6 pb-12 pt-8 sm:pt-12">

      {/* Subtle ambient background */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%, #24e2630b, transparent 70%)",
        }}
      />

      {/* Branding */}
      <div className="flex flex-col items-center">
        <div className="mb-4 flex items-center gap-3">
          <AudioLines
            size={36}
            strokeWidth={2.8}
            className="text-primary"
          />

          <h1 className="text-5xl font-bold lowercase tracking-tighter sm:text-6xl">
            {siteConfig.name}
          </h1>
        </div>

        <p className="text-sm font-medium text-muted">
          How well do you know music?
        </p>
      </div>

      {/* Launch information */}
      <section className="mt-14 flex flex-col items-center text-center">

        <div className="mb-5 flex items-center gap-2 rounded-full bg-primary-muted px-3 py-1.5">
          <span className="size-1.5 rounded-full bg-primary" />

          <span className="text-xs font-semibold text-primary">
            Coming soon
          </span>
        </div>

        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          The wait is almost over.
        </h2>

        <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
          Discover music, challenge your friends and
          compete for the top spot.
        </p>
      </section>

      {/* Countdown */}
      <section className="mt-10">
        <Countdown targetDate={siteConfig.launchDate} />
      </section>

      {/* Notifications */}
      <div className="mt-10 flex flex-col items-center gap-3">
        <button
          disabled
          className="flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3 text-sm font-semibold text-background transition disabled:opacity-60"
        >
          <Bell size={17} />
          Notify me
        </button>

        <p className="text-xs text-subtle">
          Launch notifications available soon.
        </p>
      </div>

      {/* Development roadmap */}
      <div className="mt-14 flex w-full justify-center">
        <DevelopmentStatus />
      </div>
    </div>
  );
}
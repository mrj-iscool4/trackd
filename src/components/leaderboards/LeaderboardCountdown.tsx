"use client";

import {
  useEffect,
  useState,
} from "react";

import { useRouter } from "next/navigation";

import { Clock } from "lucide-react";

function getRemaining(resetAt: string) {
  const remaining = Math.max(
    0,
    Math.floor(
      (Date.parse(resetAt) - Date.now()) / 1000
    )
  );

  return {
    total: remaining,
    days: Math.floor(remaining / 86400),
    hours: Math.floor((remaining % 86400) / 3600),
    minutes: Math.floor((remaining % 3600) / 60),
    seconds: remaining % 60,
  };
}

export default function LeaderboardCountdown({
  resetAt,
}: {
  resetAt: string;
}) {
  const router = useRouter();

  const [remaining, setRemaining] =
    useState<ReturnType<typeof getRemaining> | null>(
      null
    );

  useEffect(() => {
    let refreshed = false;

    function update() {
      const next = getRemaining(resetAt);

      setRemaining(next);

      if (next.total === 0 && !refreshed) {
        refreshed = true;
        router.refresh();
      }
    }

    update();

    const interval = window.setInterval(
      update,
      1000
    );

    return () => window.clearInterval(interval);

  }, [resetAt, router]);

  function pad(value: number) {
    return String(value).padStart(2, "0");
  }

  return (
    <div className="flex items-center gap-2 text-xs text-muted">

      <Clock size={15} />

      <span>Resets in</span>

      <span className="font-medium tabular-nums text-foreground">

        {remaining === null
          ? "--:--:--"
          : remaining.total === 0
            ? "Resetting..."
            : `${
                remaining.days > 0
                  ? `${remaining.days}d `
                  : ""
              }${pad(remaining.hours)}:${pad(
                remaining.minutes
              )}:${pad(remaining.seconds)}`}

      </span>

    </div>
  );
}
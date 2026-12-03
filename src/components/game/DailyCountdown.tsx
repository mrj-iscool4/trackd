"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock } from "lucide-react";

interface DailyCountdownProps {
  resetsAt: string;
}

function formatTime(milliseconds: number) {
  const totalSeconds = Math.max(
    0,
    Math.ceil(milliseconds / 1000)
  );

  const hours = Math.floor(totalSeconds / 3600);

  const minutes = Math.floor(
    (totalSeconds % 3600) / 60
  );

  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map((value) =>
      String(value).padStart(2, "0")
    )
    .join(":");
}

export default function DailyCountdown({
  resetsAt,
}: DailyCountdownProps) {
  const router = useRouter();

  const [remaining, setRemaining] =
    useState<number | null>(null);

  useEffect(() => {
    const target = new Date(resetsAt).getTime();

    let refreshed = false;

    function update() {
      const difference = Math.max(
        0,
        target - Date.now()
      );

      setRemaining(difference);

      if (difference === 0 && !refreshed) {
        refreshed = true;
        router.refresh();
      }
    }

    update();

    const interval = setInterval(update, 1000);

    return () => clearInterval(interval);
  }, [resetsAt, router]);

  return (
    <div>
      <div className="flex items-center gap-2 text-xs font-medium text-muted">
        <Clock size={14} />
        Next reset
      </div>

      <p className="mt-2 text-xl font-semibold tabular-nums tracking-tight text-primary sm:text-2xl">
        {remaining === null
          ? "--:--:--"
          : formatTime(remaining)}
      </p>

      <p className="mt-1 text-[11px] text-subtle">
        Midnight UTC
      </p>
    </div>
  );
}
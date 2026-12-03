"use client";

import { useEffect, useState } from "react";

interface CountdownProps {
  targetDate: string;
}

export default function Countdown({
  targetDate,
}: CountdownProps) {
  const [remaining, setRemaining] = useState<number | null>(
    null
  );

  useEffect(() => {
    const target = new Date(targetDate).getTime();

    function update() {
      setRemaining(
        Math.max(0, Math.floor((target - Date.now()) / 1000))
      );
    }

    update();

    const timer = window.setInterval(update, 1000);

    return () => window.clearInterval(timer);
  }, [targetDate]);

  const seconds = remaining ?? 0;

  const units = [
    {
      label: "Days",
      value: Math.floor(seconds / 86400),
    },
    {
      label: "Hours",
      value: Math.floor((seconds % 86400) / 3600),
    },
    {
      label: "Minutes",
      value: Math.floor((seconds % 3600) / 60),
    },
    {
      label: "Seconds",
      value: seconds % 60,
    },
  ];

  return (
    <div className="flex flex-col items-center gap-5">
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted">
        {remaining === 0 ? "Launch date reached" : "Launching in"}
      </p>

      <div
        role="timer"
        aria-label="Time until launch"
        className="flex items-start justify-center gap-3 sm:gap-6"
      >
        {units.map((unit, index) => (
          <div key={unit.label} className="flex items-start gap-3 sm:gap-6">
            {index !== 0 && (
              <span className="text-3xl font-medium text-border sm:text-5xl">
                :
              </span>
            )}

            <div className="flex min-w-12 flex-col items-center gap-2 sm:min-w-16">
              <span className="text-3xl font-semibold tracking-tight tabular-nums sm:text-5xl">
                {remaining === null
                  ? "--"
                  : String(unit.value).padStart(2, "0")}
              </span>

              <span className="text-xs text-muted">
                {unit.label}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
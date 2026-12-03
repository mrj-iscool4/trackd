"use client";

import { adsConfig } from "@/config/ads";

import type { AdPlacement } from "@/config/ads";

interface AdSlotProps {
  placement: AdPlacement;
}

export default function AdSlot({
  placement,
}: AdSlotProps) {
  const config = adsConfig.placements[placement];

  if (!adsConfig.preview || adsConfig.enabled) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement placeholder"
      className="flex shrink-0 flex-col items-center gap-2"
    >
      <span className="
        text-[10px] font-medium
        uppercase tracking-widest text-subtle
      ">
        Advertisement
      </span>

      <div
        style={{
          width: config.width,
          height: config.height,
        }}
        className="
          flex flex-col items-center
          justify-center gap-2
          rounded-xl border border-dashed
          border-border bg-surface/30
        "
      >
        <span className="text-xs text-subtle">
          Ad space
        </span>

        <span className="
          text-[10px] tabular-nums text-subtle
        ">
          {config.width} × {config.height}
        </span>
      </div>
    </aside>
  );
}
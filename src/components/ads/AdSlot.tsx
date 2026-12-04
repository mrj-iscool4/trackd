"use client";

import { useSyncExternalStore } from "react";

import { adsConfig } from "@/config/ads";
import type { AdPlacement } from "@/config/ads";
import type { AdvertisingPlacement } from "@/types/advertising";
import useAdvertising from "@/hooks/advertising/useAdvertising";
import AdCreative from "./AdCreative";

interface AdSlotProps {
  placement: AdPlacement;
  className?: string;
  desktopOnly?: boolean;
  showPlaceholder?: boolean;
}

const DESKTOP_QUERY = "(min-width: 1600px)";

function subscribeDesktop(onChange: () => void) {
  const media = window.matchMedia(DESKTOP_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function getDesktop() {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

function getServerDesktop() {
  return false;
}

function databasePlacement(placement: AdPlacement): AdvertisingPlacement | null {
  if (placement === "homeLeft") return "sidebar_left";
  if (placement === "homeRight") return "sidebar_right";
  return null;
}

export default function AdSlot({
  placement,
  className = "",
  desktopOnly = false,
  showPlaceholder = true,
}: AdSlotProps) {
  const config = adsConfig.placements[placement];

  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktop,
    getServerDesktop,
  );

  const advertising = useAdvertising(
    desktopOnly && !isDesktop ? null : databasePlacement(placement),
  );

  // Sidebars show the first ordered active creative. They do not auto-refresh
  // through several sponsors like the editorial homepage carousel.
  const creative = advertising?.enabled ? advertising.items[0] : undefined;
  const showPreview = showPlaceholder && adsConfig.preview && !adsConfig.enabled;

  if (!creative && !showPreview) return null;

  return (
    <aside
      aria-label={creative?.type === "sponsorship" ? "Advertisement" : creative ? "Trackd promotion" : "Advertisement placeholder"}
      className={className}
    >
      <div className="flex shrink-0 flex-col items-center gap-2">
        <span className="text-[10px] font-medium uppercase tracking-widest text-subtle">
          {creative
            ? creative.type === "sponsorship"
              ? "Advertisement"
              : "Trackd promotion"
            : "Advertisement"}
        </span>

        <div
          style={{
            width: config.width,
            height: config.height,
          }}
          className={`flex flex-col items-center justify-center overflow-hidden rounded-xl border border-border ${
            creative ? "bg-surface" : "gap-2 border-dashed bg-surface/30"
          }`}
        >
          {creative ? (
            <AdCreative
              key={creative.id}
              creative={creative}
              format="sidebar"
              analyticsEnabled={advertising?.enabled === true && advertising.analyticsEnabled === true}
            />
          ) : (
            <>
              <span className="text-xs text-subtle">Ad space</span>
              <span className="text-[10px] tabular-nums text-subtle">
                {config.width} × {config.height}
              </span>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}

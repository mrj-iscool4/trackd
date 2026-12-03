"use client";

import { useState } from "react";
import { Disc3 } from "lucide-react";

interface TrackArtworkProps {
  src?: string | null;
  title: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const SIZES = {
  sm: { container: "size-9", icon: 18 },
  md: { container: "size-11", icon: 22 },
  lg: { container: "size-16", icon: 30 },
  xl: { container: "size-24", icon: 42 },
};

export default function TrackArtwork({
  src,
  title,
  size = "md",
  className = "",
}: TrackArtworkProps) {
  const [failedSrc, setFailedSrc] =
    useState<string | null>(null);

  const config = SIZES[size];

  return (
    <div
      className={`
        ${config.container}
        flex shrink-0 items-center justify-center
        overflow-hidden rounded-lg border border-border
        bg-surface-hover
        ${className}
      `}
    >
      {src && src !== failedSrc ? (
        <img
          src={src}
          alt={`${title} artwork`}
          loading="lazy"
          onError={() => setFailedSrc(src)}
          className="size-full object-cover"
        />
      ) : (
        <Disc3
          size={config.icon}
          strokeWidth={1.5}
          className="text-muted"
          aria-hidden="true"
        />
      )}
    </div>
  );
}
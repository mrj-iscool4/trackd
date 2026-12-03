"use client";

import { useState } from "react";
import { BadgeCheck, UserRound } from "lucide-react";

interface AvatarProps {
  src?: string | null;
  name: string;
  verified?: boolean;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}

const SIZES = {
  xs: {
    container: "size-7",
    icon: 14,
    badge: 12,
    badgeContainer: "size-4",
  },
  sm: {
    container: "size-9",
    icon: 18,
    badge: 14,
    badgeContainer: "size-[18px]",
  },
  md: {
    container: "size-11",
    icon: 22,
    badge: 18,
    badgeContainer: "size-5",
  },
  lg: {
    container: "size-16",
    icon: 32,
    badge: 23,
    badgeContainer: "size-7",
  },
  xl: {
    container: "size-24 sm:size-28",
    icon: 48,
    badge: 29,
    badgeContainer: "size-9",
  },
};

export default function Avatar({
  src,
  name,
  verified = false,
  size = "md",
  className = "",
}: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(
    null
  );

  const config = SIZES[size];
  const showImage = src && src !== failedSrc;

  return (
    <div
      className={`relative inline-flex shrink-0 ${className}`}
    >
      <div
        className={`
          ${config.container}
          flex items-center justify-center
          overflow-hidden rounded-full
          border border-border bg-surface-hover
        `}
      >
        {showImage ? (
          <img
            src={src}
            alt={`${name}'s profile picture`}
            onError={() => setFailedSrc(src)}
            className="size-full object-cover"
          />
        ) : (
          <UserRound
            size={config.icon}
            strokeWidth={1.6}
            className="text-muted"
            aria-label={`${name}'s default avatar`}
          />
        )}
      </div>

      {verified && (
        <div
          title="Verified account"
          className={`
            absolute -bottom-0.5 -right-0.5
            ${config.badgeContainer}
            flex items-center justify-center
            rounded-full bg-background
          `}
        >
          <BadgeCheck
            size={config.badge}
            className="fill-primary text-background"
            aria-label="Verified account"
          />
        </div>
      )}
    </div>
  );
}
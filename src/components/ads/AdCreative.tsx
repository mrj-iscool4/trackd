"use client";

import Link from "next/link";
import { createElement, useState, useEffect, useRef } from "react";
import { recordAdvertisingEvent } from "@/lib/advertising/events";
import {
  ArrowRight,
  AudioLines,
  CalendarDays,
  Crown,
  Headphones,
  Megaphone,
  MessagesSquare,
  Target,
  Trophy,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  getAdvertisingDestination,
  getAdvertisingImage,
} from "@/lib/advertising/urls";
import type { AdvertisingCreative } from "@/types/advertising";

interface AdCreativeProps {
  creative: AdvertisingCreative;
  format: "hero" | "sidebar";
  active?: boolean;
  analyticsEnabled?: boolean;
}

const icons = new Map<string, LucideIcon>([
  ["audio-lines", AudioLines],
  ["calendar-days", CalendarDays],
  ["crown", Crown],
  ["headphones", Headphones],
  ["megaphone", Megaphone],
  ["messages-square", MessagesSquare],
  ["target", Target],
  ["trophy", Trophy],
  ["zap", Zap],
]);

function luminance(hex: string): number {
  const rgb = [1, 3, 5].map((offset) => {
    const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045
      ? value / 12.92
      : ((value + 0.055) / 1.055) ** 2.4;
  });

  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

function readableText(background: string): string {
  return contrast("#ffffff", background) >= contrast("#000000", background)
    ? "#ffffff"
    : "#000000";
}

function CreativeArtwork({
  creative,
  sidebar,
}: {
  creative: AdvertisingCreative;
  sidebar: boolean;
}) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const image = getAdvertisingImage(creative.imageUrl);
  const Icon = icons.get(creative.icon ?? "") ?? AudioLines;

  if (image && failedImage !== image) {
    return (
      <div
        className={
          sidebar
            ? "flex h-28 w-full shrink-0 items-center justify-center overflow-hidden"
            : "flex h-full min-h-0 w-full items-center justify-center overflow-hidden"
        }
      >
        {/* Only approved first-party artwork can reach this image element. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={creative.imageAlt ?? ""}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailedImage(image)}
          className="max-h-full max-w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`relative flex items-center justify-center ${
        sidebar ? "size-20" : "size-40 xl:size-56"
      }`}
      style={{ color: creative.accentColor }}
    >
      <div
        className="absolute inset-0 rounded-full opacity-[0.05]"
        style={{ backgroundColor: creative.accentColor }}
      />
      {[0.65, 0.85, 1].map((scale) => (
        <div
          key={scale}
          className="absolute rounded-full border border-current opacity-[0.12]"
          style={{ width: `${scale * 100}%`, height: `${scale * 100}%` }}
        />
      ))}
      {createElement(Icon, {
        strokeWidth: 1.4,
        className: sidebar ? "size-9" : "size-20 xl:size-28",
      })}
    </div>
  );
}

function CreativeButton({ creative, analyticsEnabled }: { creative: AdvertisingCreative; analyticsEnabled: boolean }) {
  const destination = getAdvertisingDestination(creative.destinationUrl);
  if (!destination || !creative.buttonLabel?.trim()) return null;

  const style = {
    backgroundColor: creative.accentColor,
    color: readableText(creative.accentColor),
  };

  const className = `
    inline-flex max-w-full items-center justify-center gap-2
    rounded-lg px-4 py-3 text-center text-xs font-semibold
    transition-opacity hover:opacity-85 focus-visible:outline
    focus-visible:outline-2 focus-visible:outline-offset-4
    focus-visible:outline-current
  `;

  const content = (
    <>
      <span className="min-w-0 break-words">{creative.buttonLabel}</span>
      <ArrowRight size={14} className="shrink-0" aria-hidden="true" />
    </>
  );

  if (destination.external) {
    return (
      <a
        href={destination.href}
        onClick={() => { if (analyticsEnabled) void recordAdvertisingEvent(creative.id,"click"); }}
        target="_blank"
        rel={
          creative.type === "sponsorship"
            ? "sponsored noopener noreferrer"
            : "noopener noreferrer"
        }
        className={className}
        style={style}
      >
        {content}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }

  return (
    <Link
      href={destination.href}
      onClick={() => { if (analyticsEnabled) void recordAdvertisingEvent(creative.id,"click"); }}
      prefetch={false}
      className={className}
      style={style}
    >
      {content}
    </Link>
  );
}

export default function AdCreative({
  creative,
  format,
  active = true,
  analyticsEnabled = false,
}: AdCreativeProps) {
  const element = useRef<HTMLDivElement>(null);
  const counted = useRef<string | null>(null);
  useEffect(() => {
    if (!analyticsEnabled || !active || !element.current || counted.current === creative.id || typeof IntersectionObserver === "undefined") return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let visible = false;
    const cancel = () => { if (timer !== undefined) clearTimeout(timer); timer = undefined; };
    const update = () => {
      cancel();
      if (visible && document.visibilityState === "visible" && counted.current !== creative.id) timer = setTimeout(() => {
        if (document.visibilityState !== "visible") return;
        counted.current = creative.id;
        void recordAdvertisingEvent(creative.id,"impression");
      },1000);
    };
    const observer = new IntersectionObserver(entries => { visible = entries.some(e=>e.isIntersecting && e.intersectionRatio>=0.5); update(); },{threshold:0.5});
    observer.observe(element.current); document.addEventListener("visibilitychange",update);
    return () => {cancel();observer.disconnect();document.removeEventListener("visibilitychange",update);};
  },[active,creative.id,analyticsEnabled]);
  const sidebar = format === "sidebar";
  const foreground = readableText(creative.backgroundColor);
  const headingAccent =
    contrast(creative.accentColor, creative.backgroundColor) >= 4.5
      ? creative.accentColor
      : foreground;

  const sponsor = creative.type === "sponsorship";
  const category = sponsor
    ? `Advertisement${creative.sponsorName ? ` · ${creative.sponsorName}` : ""}`
    : creative.type === "house"
      ? "Trackd promotion"
      : "Trackd";

  const description = creative.description;
  const hasArtwork = Boolean(getAdvertisingImage(creative.imageUrl));

  return (
    <div
      ref={element}
      className={`relative isolate flex min-w-0 overflow-hidden ${
        sidebar
          ? "h-full flex-col items-center justify-center gap-4 px-3 py-5 text-center"
          : "h-full min-h-[340px] flex-1 flex-col justify-center gap-5 px-7 py-10 sm:px-10 sm:py-12 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:px-12 lg:py-14"
      }`}
      style={{ backgroundColor: creative.backgroundColor, color: foreground }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.07]"
        style={{
          background: `radial-gradient(ellipse at 85% 50%, ${creative.accentColor}, transparent 75%)`,
        }}
      />

      {sidebar && (
        <CreativeArtwork creative={creative} sidebar />
      )}

      <div className={`min-w-0 ${sidebar ? "w-full space-y-4" : "relative z-10 flex-1 space-y-4 lg:max-w-[58%]"}`}>
        <div className="space-y-1.5">
          <p className={`break-words text-[10px] font-semibold uppercase tracking-[0.13em] ${sidebar ? "line-clamp-2" : ""}`}>
            {category}
          </p>
          {creative.eyebrow && (
            <p className={`break-words text-[10px] font-medium uppercase tracking-wide opacity-80 ${sidebar ? "line-clamp-2" : ""}`}>
              {creative.eyebrow}
            </p>
          )}
        </div>

        <h2
          className={`break-words font-bold leading-tight tracking-tight ${
            sidebar
              ? "text-xl"
              : "text-3xl sm:text-4xl lg:text-5xl"
          }`}
        >
          <span className={sidebar ? "block line-clamp-3" : "block"}>
            {creative.heading}
          </span>
          {creative.highlightedHeading && (
            <span className={sidebar ? "block line-clamp-3" : "block"} style={{ color: headingAccent }}>
              {creative.highlightedHeading}
            </span>
          )}
        </h2>

        {description && (
          <p
            className={`break-words leading-relaxed opacity-80 ${
              sidebar ? "text-xs line-clamp-6" : "max-w-md text-sm sm:text-base"
            }`}
          >
            {description}
          </p>
        )}

        <CreativeButton creative={creative} analyticsEnabled={analyticsEnabled} />
      </div>

      {!sidebar && (
        <div
          className={`${
            hasArtwork ? "flex max-h-40 lg:max-h-72" : "hidden lg:flex"
          } min-w-0 flex-1 items-center justify-center lg:w-[42%]`}
        >
          <CreativeArtwork creative={creative} sidebar={false} />
        </div>
      )}
    </div>
  );
}

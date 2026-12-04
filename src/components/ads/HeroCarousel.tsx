"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

import AdCreative from "./AdCreative";
import useAdvertising from "@/hooks/advertising/useAdvertising";

interface HeroCarouselProps {
  children: ReactNode;
}

const ORIGINAL_SLIDE = "trackd-original";

function subscribeVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

function getVisibility() {
  return document.visibilityState !== "hidden";
}

function getServerVisibility() {
  return true;
}

export default function HeroCarousel({ children }: HeroCarouselProps) {
  const advertising = useAdvertising("home_hero");
  const reducedMotion = Boolean(useReducedMotion());

  const pageVisible = useSyncExternalStore(
    subscribeVisibility,
    getVisibility,
    getServerVisibility,
  );

  const [activeId, setActiveId] = useState(ORIGINAL_SLIDE);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [paused, setPaused] = useState(false);
  const [touching, setTouching] = useState(false);

  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const slides = useMemo(() => {
    if (!advertising?.enabled) return [];
    // Stable IDs and ordering even if the database result is refreshed.
    return Array.from(
      new Map(advertising.items.map((item) => [item.id, item])).values(),
    );
  }, [advertising]);

  const ids = useMemo(
    () => [ORIGINAL_SLIDE, ...slides.map((slide) => slide.id)],
    [slides],
  );

  const activeIndex = Math.max(0, ids.indexOf(activeId));
  const currentId = ids[activeIndex];
  const hasMultipleSlides = ids.length > 1;

  const intervalMs = advertising?.enabled ? advertising.intervalMs : 8000;

  const autoplayEnabled =
    hasMultipleSlides &&
    advertising?.enabled === true &&
    advertising.autoplay &&
    !reducedMotion;

  const rotating =
    autoplayEnabled &&
    !paused &&
    !hovered &&
    !focused &&
    !touching &&
    pageVisible;

  const goTo = useCallback(
    (nextIndex: number, nextDirection?: 1 | -1) => {
      if (ids.length < 2) return;

      const wrapped = (nextIndex + ids.length) % ids.length;

      if (wrapped === activeIndex) return;

      setDirection(nextDirection ?? (wrapped > activeIndex ? 1 : -1));
      setActiveId(ids[wrapped]);
    },
    [activeIndex, ids],
  );

  useEffect(() => {
    if (!rotating) return;

    const timer = window.setTimeout(
      () => goTo(activeIndex + 1, 1),
      intervalMs,
    );

    return () => window.clearTimeout(timer);
  }, [activeIndex, goTo, intervalMs, rotating]);

  function slideProps(id: string) {
    const active = currentId === id;

    return {
      initial: false as const,
      animate: {
        opacity: active ? 1 : 0,
        x: reducedMotion || active ? 0 : direction * -24,
      },
      transition: {
        duration: reducedMotion ? 0 : 0.35,
        ease: "easeOut" as const,
      },
      "aria-hidden": !active,
      inert: !active,
      style: {
        pointerEvents: active ? ("auto" as const) : ("none" as const),
        zIndex: active ? 1 : 0,
      },
    };
  }

  const controlClass = `
    inline-flex size-8 shrink-0 items-center justify-center
    rounded-md border border-border bg-background/50
    text-muted transition-colors hover:bg-surface-hover
    hover:text-foreground focus-visible:outline
    focus-visible:outline-2 focus-visible:outline-primary
  `;

  return (
    <section
      aria-label="Trackd highlights"
      aria-roledescription={hasMultipleSlides ? "carousel" : undefined}
      className="relative isolate overflow-hidden rounded-2xl border border-border bg-surface"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        const next = event.relatedTarget;

        if (!next || !event.currentTarget.contains(next as Node)) {
          setFocused(false);
        }
      }}
    >
      {/* Every slide occupies the same grid cell. The tallest slide determines
          the height so navigation never shifts the rest of the homepage. */}
      <div
        className="relative grid min-w-0 overflow-hidden touch-pan-y"
        onTouchStart={(event) => {
          setTouching(true);
          if (event.touches.length !== 1) {
            touchStart.current = null;
            return;
          }

          touchStart.current = {
            x: event.touches[0].clientX,
            y: event.touches[0].clientY,
          };
        }}
        onTouchCancel={() => {
          touchStart.current = null;
          setTouching(false);
        }}
        onTouchEnd={(event) => {
          setTouching(false);
          const start = touchStart.current;
          const end = event.changedTouches[0];
          touchStart.current = null;

          if (!start || !end || !hasMultipleSlides) return;

          const dx = end.clientX - start.x;
          const dy = end.clientY - start.y;

          if (Math.abs(dx) >= 60 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            const nextDirection = dx < 0 ? 1 : -1;
            goTo(activeIndex + nextDirection, nextDirection);
          }
        }}
      >
        <motion.div
          {...slideProps(ORIGINAL_SLIDE)}
          role={hasMultipleSlides ? "group" : undefined}
          aria-roledescription={hasMultipleSlides ? "slide" : undefined}
          aria-label={hasMultipleSlides ? `1 of ${ids.length}: Daily challenges` : undefined}
          className="col-start-1 row-start-1 min-w-0"
        >
          {children}
        </motion.div>

        {slides.map((creative, index) => (
          <motion.div
            key={creative.id}
            {...slideProps(creative.id)}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 2} of ${ids.length}: ${creative.heading}`}
            className="col-start-1 row-start-1 flex min-w-0"
          >
            <AdCreative creative={creative} format="hero" active={currentId === creative.id} analyticsEnabled={advertising?.enabled === true && advertising.analyticsEnabled === true} />
          </motion.div>
        ))}
      </div>

      {hasMultipleSlides && (
        <div
          className="relative z-10 flex items-center justify-between gap-3 border-t border-border bg-surface px-3 py-2.5 sm:px-5"
          aria-label="Carousel controls"
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault();
              const nextDirection = event.key === "ArrowLeft" ? -1 : 1;
              goTo(activeIndex + nextDirection, nextDirection);
            }
          }}
        >
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              className={controlClass}
              onClick={() => goTo(activeIndex - 1, -1)}
              aria-label="Previous promotion"
            >
              <ChevronLeft size={17} />
            </button>
            <button
              type="button"
              className={controlClass}
              onClick={() => goTo(activeIndex + 1, 1)}
              aria-label="Next promotion"
            >
              <ChevronRight size={17} />
            </button>
          </div>

          <div className="flex min-w-0 flex-1 items-center justify-center gap-1 overflow-x-auto">
            {ids.map((id, index) => {
              const current = index === activeIndex;

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => goTo(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  aria-current={current ? "true" : undefined}
                  className="flex h-8 shrink-0 items-center justify-center rounded px-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <span
                    className={`relative block h-1.5 overflow-hidden rounded-full transition-[width,background-color] ${
                      current
                        ? "w-7 bg-primary/25"
                        : "w-1.5 bg-border hover:bg-subtle"
                    }`}
                  >
                    {current && (
                      rotating ? (
                        <motion.span
                          key={`${currentId}:${intervalMs}`}
                          className="absolute inset-0 origin-left rounded-full bg-primary"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: intervalMs / 1000, ease: "linear" }}
                        />
                      ) : (
                        <span className="absolute inset-0 rounded-full bg-primary" />
                      )
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="text-[10px] tabular-nums text-subtle" aria-live={rotating ? "off" : "polite"}>
              <span className="sr-only">Slide </span>
              {activeIndex + 1}/{ids.length}
            </span>

            {autoplayEnabled && (
              <button
                type="button"
                className={controlClass}
                onClick={() => setPaused((value) => !value)}
                aria-label={paused ? "Resume automatic rotation" : "Pause automatic rotation"}
              >
                {paused ? <Play size={15} /> : <Pause size={15} />}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

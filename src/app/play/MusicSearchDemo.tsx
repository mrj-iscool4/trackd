"use client";

import { useState } from "react";

import {
  AudioLines,
  ArrowRight,
  RotateCcw,
  Music2,
  CircleCheck,
} from "lucide-react";

import SongSearch from "@/components/music/SongSearch";
import TrackArtwork from "@/components/music/TrackArtwork";

import type { MusicTrack } from "@/lib/music/types";

export default function MusicSearchDemo() {
  const [selected, setSelected] =
    useState<MusicTrack | null>(null);

  const [submitted, setSubmitted] =
    useState<MusicTrack | null>(null);

  function submitGuess() {
    if (!selected) return;

    setSubmitted(selected);
    setSelected(null);
  }

  return (
    <div className="mx-auto w-full max-w-xl px-5 py-12">

      {/* Heading */}

      <div className="mb-8 text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-primary/20 bg-primary-muted">
          <AudioLines
            size={32}
            className="text-primary"
          />
        </div>

        <h1 className="mt-5 text-3xl font-bold tracking-tight">
          Music search
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-muted">
          Explore the Trackd music catalogue.
        </p>
      </div>

      {/* Search */}

      <section className="rounded-xl border border-border bg-surface p-6">
        <div className="mb-4 flex items-center gap-2">
          <Music2
            size={18}
            className="text-primary"
          />

          <h2 className="text-sm font-semibold">
            Select a track
          </h2>
        </div>

        <SongSearch
          selected={selected}
          onSelect={setSelected}
        />

        <button
          type="button"
          disabled={!selected}
          onClick={submitGuess}
          className="
            mt-5 flex w-full items-center
            justify-center gap-2 rounded-lg
            bg-primary px-4 py-3
            text-sm font-semibold text-background
            transition-colors hover:bg-primary-hover
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
        >
          Submit selection
          <ArrowRight size={17} />
        </button>
      </section>

      {/* Selected track details */}

      {submitted && (
        <section className="mt-5 rounded-xl border border-border bg-surface p-6">

          <div className="mb-5 flex items-center gap-2 text-sm font-medium text-primary">
            <CircleCheck size={17} />
            Track selected successfully
          </div>

          <div className="flex items-center gap-4">
            <TrackArtwork
              src={submitted.artwork}
              title={submitted.album}
              size="xl"
            />

            <div className="min-w-0">
              <h2 className="truncate text-xl font-semibold">
                {submitted.title}
              </h2>

              <p className="mt-1 text-sm text-muted">
                {submitted.artist}
              </p>

              <p className="mt-1 text-xs text-subtle">
                {submitted.album}
              </p>
            </div>
          </div>

          <div className="mt-5 divide-y divide-border rounded-lg border border-border bg-background px-4">

            {[
              ["Provider", submitted.provider],
              ["Track ID", submitted.providerId],
              ["Duration", `${submitted.duration}s`],
              [
                "Preview available",
                submitted.previewAvailable
                  ? "Yes"
                  : "No",
              ],
              [
                "Explicit",
                submitted.explicit ? "Yes" : "No",
              ],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex items-center justify-between gap-4 py-3"
              >
                <span className="text-xs text-muted">
                  {label}
                </span>

                <span className="text-xs font-medium">
                  {value}
                </span>
              </div>
            ))}
          </div>

          <a
            href={submitted.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex text-sm font-medium text-primary hover:underline"
          >
            View on Deezer
          </a>

          <button
            type="button"
            onClick={() => setSubmitted(null)}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm text-muted transition hover:bg-surface-hover"
          >
            <RotateCcw size={15} />
            Clear selection
          </button>

        </section>
      )}

      <p className="mt-6 text-center text-xs text-subtle">
        Trackd · Music integration preview
      </p>
    </div>
  );
}
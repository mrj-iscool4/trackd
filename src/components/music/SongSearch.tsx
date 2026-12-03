"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import {
  Search,
  X,
  LoaderCircle,
  Music2,
  Check,
  Plus,
  CircleAlert,
} from "lucide-react";

import { useDebounce } from "@/hooks/useDebounce";

import TrackArtwork from "./TrackArtwork";

import type {
  MusicTrack,
  MusicSearchResult,
} from "@/lib/music/types";

interface SongSearchProps {
  selected: MusicTrack | null;
  onSelect: (track: MusicTrack | null) => void;
  disabled?: boolean;
  excludedIds?: string[];
  placeholder?: string;
}

const EMPTY_IDS: string[] = [];

export default function SongSearch({
  selected,
  onSelect,
  disabled = false,
  excludedIds = EMPTY_IDS,
  placeholder = "Search for a song or artist...",
}: SongSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MusicTrack[]>([]);
  const [resultQuery, setResultQuery] = useState("");

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const listboxId = useId();
  const inputId = useId();

  const debouncedQuery = useDebounce(query, 350);

  const visibleResults = results.filter(
    (track) => !excludedIds.includes(track.id)
  );

  const waitingForSearch =
    query.trim().length >= 2 &&
    query.trim() !== resultQuery;

  const showLoading =
    loading || waitingForSearch;

  const showDropdown =
    open &&
    !disabled &&
    !selected &&
    query.trim().length >= 2;

  // ─────────────────────────────────────────
  // SEARCH REQUEST
  // ─────────────────────────────────────────

  useEffect(() => {
    const search = debouncedQuery.trim();

    if (
      search.length < 2 ||
      selected ||
      disabled ||
      !open
    ) {
      return;
    }

    const controller = new AbortController();

    async function searchTracks() {
      setLoading(true);
      setError("");
      setActiveIndex(-1);

      try {
        const params = new URLSearchParams({
          q: search,
          limit: "15",
        });

        const response = await fetch(
          `/api/music/search?${params.toString()}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error(
            response.status === 401
              ? "Sign in to search for music."
              : "Music search is temporarily unavailable."
          );
        }

        const data: MusicSearchResult =
          await response.json();

        if (controller.signal.aborted) return;

        setResults(data.tracks ?? []);
        setResultQuery(search);
      } catch (error) {
        if (controller.signal.aborted) return;

        setResults([]);
        setResultQuery(search);

        setError(
          error instanceof Error
            ? error.message
            : "Unable to search for music."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void searchTracks();

    return () => controller.abort();
  }, [debouncedQuery, selected, disabled, open]);

  // ─────────────────────────────────────────
  // OUTSIDE CLICK
  // ─────────────────────────────────────────

  useEffect(() => {
    function handleOutsideClick(event: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(
          event.target as Node
        )
      ) {
        setOpen(false);
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );
    };
  }, []);

  // ─────────────────────────────────────────
  // TRACK SELECTION
  // ─────────────────────────────────────────

  function selectTrack(track: MusicTrack) {
    if (disabled) return;

    onSelect(track);

    setQuery("");
    setResults([]);
    setResultQuery("");
    setOpen(false);
    setActiveIndex(-1);
    setLoading(false);
    setError("");
  }

  function clearSelection() {
    onSelect(null);

    setQuery("");
    setResults([]);
    setResultQuery("");
    setActiveIndex(-1);
    setError("");
    setLoading(false);
    setOpen(false);

    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  }

  // ─────────────────────────────────────────
  // KEYBOARD NAVIGATION
  // ─────────────────────────────────────────

  function handleKeyDown(
    event: KeyboardEvent<HTMLInputElement>
  ) {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }

    if (
      !showDropdown ||
      showLoading ||
      visibleResults.length === 0
    ) {
      return;
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();

        setActiveIndex((current) =>
          current < visibleResults.length - 1
            ? current + 1
            : 0
        );
        break;

      case "ArrowUp":
        event.preventDefault();

        setActiveIndex((current) =>
          current > 0
            ? current - 1
            : visibleResults.length - 1
        );
        break;

      case "Enter":
        event.preventDefault();

        if (visibleResults[activeIndex]) {
          selectTrack(
            visibleResults[activeIndex]
          );
        }

        break;
    }
  }

  // ─────────────────────────────────────────
  // SELECTED TRACK
  // ─────────────────────────────────────────

  if (selected) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-primary/30 bg-primary-muted p-3">
        <TrackArtwork
          src={selected.artwork}
          title={selected.album}
          size="md"
        />

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">
            {selected.title}
          </p>

          <p className="mt-1 truncate text-xs text-muted">
            {selected.artist}
          </p>
        </div>

        <Check
          size={18}
          className="shrink-0 text-primary"
          aria-hidden="true"
        />

        <button
          type="button"
          disabled={disabled}
          onClick={clearSelection}
          aria-label="Remove selected song"
          className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted transition hover:bg-surface hover:text-foreground disabled:opacity-40"
        >
          <X size={17} />
        </button>
      </div>
    );
  }

  // ─────────────────────────────────────────
  // SEARCH INTERFACE
  // ─────────────────────────────────────────

  return (
    <div
      ref={containerRef}
      className="relative w-full"
    >
      <label
        htmlFor={inputId}
        className="sr-only"
      >
        Search for a song
      </label>

      {/* Search input */}

      <div className="relative">
        <Search
          size={19}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
        />

        <input
          ref={inputRef}
          id={inputId}
          role="combobox"
          type="text"
          autoComplete="off"
          spellCheck={false}
          value={query}
          disabled={disabled}
          maxLength={100}
          placeholder={placeholder}
          aria-expanded={showDropdown}
          aria-controls={
            showDropdown ? listboxId : undefined
          }
          aria-autocomplete="list"
          aria-activedescendant={
            showDropdown &&
            !showLoading &&
            activeIndex >= 0 &&
            visibleResults[activeIndex]
              ? `${listboxId}-${activeIndex}`
              : undefined
          }
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(-1);
            setOpen(true);
          }}
          className="
            w-full rounded-xl border border-border
            bg-surface py-3.5 pl-12 pr-12
            text-sm text-foreground outline-none
            placeholder:text-subtle
            transition-colors
            focus:border-primary
            focus:ring-1 focus:ring-primary
            disabled:opacity-50
          "
        />

        {showLoading && showDropdown ? (
          <LoaderCircle
            size={18}
            className="absolute right-4 top-1/2 -translate-y-1/2 animate-spin text-muted"
          />
        ) : query && (
          <button
            type="button"
            disabled={disabled}
            aria-label="Clear search"
            onClick={clearSelection}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Search dropdown */}

      {showDropdown && (
        <div
          className="
            absolute inset-x-0 top-full z-50 mt-2
            overflow-hidden rounded-xl
            border border-border bg-surface
            shadow-xl
          "
        >
          {showLoading ? (
            <div
              role="status"
              className="flex items-center justify-center gap-3 px-4 py-8 text-sm text-muted"
            >
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
              Searching music...
            </div>
          ) : error ? (
            <div
              role="alert"
              className="flex items-center gap-3 px-4 py-6 text-sm text-red-400"
            >
              <CircleAlert size={18} />
              {error}
            </div>
          ) : visibleResults.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-8 text-center">
              <Music2
                size={28}
                className="text-subtle"
              />

              <p className="mt-3 text-sm font-medium">
                No tracks found
              </p>

              <p className="mt-1 text-xs text-muted">
                Try another song or artist.
              </p>
            </div>
          ) : (
            <div
              id={listboxId}
              role="listbox"
              aria-label="Song search results"
              className="max-h-80 overflow-y-auto"
            >
              {visibleResults.map((track, index) => (
                <button
                  key={track.id}
                  id={`${listboxId}-${index}`}
                  type="button"
                  role="option"
                  aria-selected={
                    activeIndex === index
                  }
                  onMouseDown={(event) =>
                    event.preventDefault()
                  }
                  onMouseEnter={() =>
                    setActiveIndex(index)
                  }
                  onClick={() =>
                    selectTrack(track)
                  }
                  className={`
                    flex w-full items-center gap-3
                    border-b border-border
                    px-4 py-3 text-left
                    transition-colors
                    last:border-b-0
                    ${
                      activeIndex === index
                        ? "bg-surface-hover"
                        : ""
                    }
                  `}
                >
                  <TrackArtwork
                    src={track.artwork}
                    title={track.album}
                    size="md"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-medium">
                        {track.title}
                      </p>

                      {track.explicit && (
                        <span
                          title="Explicit lyrics"
                          className="rounded-sm bg-border px-1 text-[9px] font-bold text-muted"
                        >
                          E
                        </span>
                      )}
                    </div>

                    <p className="mt-1 truncate text-xs text-muted">
                      {track.artist} · {track.album}
                    </p>
                  </div>

                  <Plus
                    size={17}
                    className="shrink-0 text-subtle"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Provider attribution */}

          <div className="flex justify-end border-t border-border px-4 py-2.5">
            <a
              href="https://www.deezer.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] text-subtle transition hover:text-muted"
            >
              Music catalogue provided by Deezer
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
"use client";

import {
  useRef,
  useState,
  useEffect,
  useCallback,
} from "react";

import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  AudioLines,
  CircleAlert,
  LoaderCircle,
} from "lucide-react";

// ─────────────────────────────────────
// TYPES
// ─────────────────────────────────────

interface AudioPlayerProps {
  src: string | null;
  duration: number;
  color: string;
  disabled?: boolean;
}

// ─────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────

function formatDuration(seconds: number) {
  return `${Math.max(0, seconds).toFixed(2)}s`;
}

// ─────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────

export default function AudioPlayer({
  src,
  duration,
  color,
  disabled = false,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const playbackFrame = useRef<number | null>(null);
  const playbackPending = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.75);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState("");

  const durationSeconds = Math.max(0, duration / 1000);

  const progress = Math.min(
    100,
    durationSeconds > 0
      ? (currentTime / durationSeconds) * 100
      : 0
  );

  const unavailable =
    !src || disabled || durationSeconds <= 0;

  // ─────────────────────────────────────
  // PLAYBACK TRACKING
  // ─────────────────────────────────────

  const stopPlaybackTracking = useCallback(() => {
    if (playbackFrame.current !== null) {
      cancelAnimationFrame(playbackFrame.current);
      playbackFrame.current = null;
    }
  }, []);

  const updateProgress = useCallback(() => {
    const audio = audioRef.current;

    if (!audio) return;

    const time = Math.min(
      audio.currentTime,
      durationSeconds
    );

    setCurrentTime(time);

    if (audio.currentTime >= durationSeconds) {
      audio.pause();
      stopPlaybackTracking();
    }
  }, [durationSeconds, stopPlaybackTracking]);

  const startPlaybackTracking = useCallback(() => {
    stopPlaybackTracking();

    function tick() {
      const audio = audioRef.current;

      if (!audio) return;

      if (audio.currentTime >= durationSeconds) {
        audio.pause();

        setCurrentTime(durationSeconds);
        setPlaying(false);

        stopPlaybackTracking();

        return;
      }

      setCurrentTime(audio.currentTime);

      if (!audio.paused && !audio.ended) {
        playbackFrame.current =
          requestAnimationFrame(tick);
      }
    }

    playbackFrame.current =
      requestAnimationFrame(tick);
  }, [durationSeconds, stopPlaybackTracking]);

  // ─────────────────────────────────────
  // CLEANUP
  // ─────────────────────────────────────

  useEffect(() => {
    const audio = audioRef.current;

    return () => {
      stopPlaybackTracking();
      audio?.pause();
    };
  }, [src, stopPlaybackTracking]);

  useEffect(() => {
    if (unavailable) {
      audioRef.current?.pause();
      stopPlaybackTracking();
    }
  }, [unavailable, stopPlaybackTracking]);

  // ─────────────────────────────────────
  // PLAY AUDIO
  // ─────────────────────────────────────

  async function playAudio(restart = false) {
    const audio = audioRef.current;

    if (
      !audio ||
      unavailable ||
      playbackPending.current
    ) {
      return;
    }

    playbackPending.current = true;

    setError("");
    setLoading(true);

    try {
      if (
        restart ||
        audio.ended ||
        audio.currentTime >= durationSeconds
      ) {
        audio.currentTime = 0;
        setCurrentTime(0);
      }

      audio.volume = volume;
      audio.muted = muted;

      await audio.play();
    } catch (error) {
      setPlaying(false);
      stopPlaybackTracking();

      if (
        !(error instanceof DOMException) ||
        error.name !== "AbortError"
      ) {
        setError(
          "Unable to play this audio clip. Please try again."
        );
      }
    } finally {
      playbackPending.current = false;
      setLoading(false);
    }
  }

  // ─────────────────────────────────────
  // PLAY / PAUSE
  // ─────────────────────────────────────

  function togglePlayback() {
    const audio = audioRef.current;

    if (!audio || unavailable) return;

    if (!audio.paused) {
      audio.pause();
      return;
    }

    void playAudio();
  }

  // ─────────────────────────────────────
  // REPLAY
  // ─────────────────────────────────────

  function replay() {
    const audio = audioRef.current;

    if (!audio || unavailable || loading) {
      return;
    }

    audio.pause();

    stopPlaybackTracking();

    void playAudio(true);
  }

  // ─────────────────────────────────────
  // VOLUME
  // ─────────────────────────────────────

  function changeVolume(value: number) {
    const nextVolume = Math.min(
      1,
      Math.max(0, value)
    );

    setVolume(nextVolume);
    setMuted(nextVolume === 0);

    if (audioRef.current) {
      audioRef.current.volume = nextVolume;
      audioRef.current.muted = nextVolume === 0;
    }
  }

  function toggleMute() {
    const nextMuted = !muted;

    setMuted(nextMuted);

    if (audioRef.current) {
      if (!nextMuted && volume === 0) {
        setVolume(0.75);
        audioRef.current.volume = 0.75;
      }

      audioRef.current.muted = nextMuted;
    }
  }

  // ─────────────────────────────────────
  // INTERFACE
  // ─────────────────────────────────────

  return (
    <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">

      {/* AUDIO ELEMENT */}

      {src && (
        <audio
          ref={audioRef}
          src={src}
          preload="none"

          onPlay={() => {
            setPlaying(true);
          }}

          onPlaying={() => {
            setPlaying(true);
            setLoading(false);

            startPlaybackTracking();
          }}

          onWaiting={() => {
            setLoading(true);
            stopPlaybackTracking();
          }}

          onPause={() => {
            setPlaying(false);
            setLoading(false);

            stopPlaybackTracking();
          }}

          onTimeUpdate={updateProgress}

          onEnded={() => {
            setPlaying(false);
            setLoading(false);

            updateProgress();
            stopPlaybackTracking();
          }}

          onError={() => {
            setPlaying(false);
            setLoading(false);

            stopPlaybackTracking();

            setError(
              "Audio could not be loaded. Please try again."
            );
          }}
        />
      )}

      {/* HEADER */}

      <div className="flex items-center justify-between">

        <div className="flex items-center gap-2">
          <AudioLines
            size={17}
            className="text-muted"
          />

          <span className="text-xs font-medium uppercase tracking-wider text-muted">
            Audio clip
          </span>
        </div>

        <span
          style={{ color }}
          className="text-sm font-semibold tabular-nums"
        >
          {formatDuration(durationSeconds)}
        </span>

      </div>

      {/* AUDIO VISUALISER */}

      <div className="flex h-28 items-center justify-center">

        {loading ? (
          <LoaderCircle
            size={42}
            strokeWidth={1.5}
            style={{ color }}
            className="animate-spin"
          />
        ) : (
          <AudioLines
            size={64}
            strokeWidth={1.2}
            style={{ color }}
            className={
              playing ? "animate-pulse" : ""
            }
          />
        )}

      </div>

      {/* PROGRESS BAR */}

      <div
        role="progressbar"
        aria-label="Audio playback progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
        className="h-1.5 overflow-hidden rounded-full bg-border"
      >
        <div
          className="h-full rounded-full"
          style={{
            width: `${progress}%`,
            backgroundColor: color,
          }}
        />
      </div>

      {/* DURATION */}

      <div className="mt-2 flex justify-between text-xs tabular-nums text-muted">

        <span>
          {formatDuration(
            Math.min(currentTime, durationSeconds)
          )}
        </span>

        <span>
          {formatDuration(durationSeconds)}
        </span>

      </div>

      {/* PLAYBACK CONTROLS */}

      <div className="mt-5 flex items-center justify-center gap-5">

        {/* REPLAY */}

        <button
          type="button"
          disabled={unavailable || loading}
          onClick={replay}
          aria-label="Replay audio"
          title="Replay"
          className="flex size-10 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-hover hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
        >
          <RotateCcw size={20} />
        </button>

        {/* PLAY / PAUSE */}

        <button
          type="button"
          disabled={unavailable || (loading && !playing)}
          onClick={togglePlayback}
          aria-label={
            playing ? "Pause audio" : "Play audio"
          }
          title={playing ? "Pause" : "Play"}
          style={{ backgroundColor: color }}
          className="flex size-14 items-center justify-center rounded-full text-background transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-30"
        >
          {loading ? (
            <LoaderCircle
              size={25}
              className="animate-spin"
            />
          ) : playing ? (
            <Pause
              size={25}
              fill="currentColor"
            />
          ) : (
            <Play
              size={25}
              fill="currentColor"
              className="ml-0.5"
            />
          )}
        </button>

        {/* MUTE */}

        <button
          type="button"
          disabled={unavailable}
          onClick={toggleMute}
          aria-label={
            muted ? "Unmute audio" : "Mute audio"
          }
          title={muted ? "Unmute" : "Mute"}
          className="flex size-10 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-hover hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
        >
          {muted || volume === 0 ? (
            <VolumeX size={20} />
          ) : (
            <Volume2 size={20} />
          )}
        </button>

      </div>

      {/* VOLUME SLIDER */}

      <div className="mx-auto mt-5 flex max-w-40 items-center gap-3">

        <input
          type="range"
          aria-label="Audio volume"
          min={0}
          max={1}
          step={0.05}
          value={muted ? 0 : volume}
          disabled={unavailable}
          onChange={(event) =>
            changeVolume(
              Number(event.target.value)
            )
          }
          style={{ accentColor: color }}
          className="w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-30"
        />

        <span className="w-9 shrink-0 text-right text-[10px] tabular-nums text-muted">
          {muted
            ? 0
            : Math.round(volume * 100)}
          %
        </span>

      </div>

      {/* UNAVAILABLE MESSAGE */}

      {!src && (
        <p className="mt-5 text-center text-xs text-muted">
          Audio is not configured for this challenge.
        </p>
      )}

      {/* ERROR MESSAGE */}

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-center justify-center gap-2 rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-400"
        >
          <CircleAlert
            size={15}
            className="shrink-0"
          />

          {error}
        </div>
      )}

    </section>
  );
}
"use client";

import {
  useRef,
  useState,
} from "react";

import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  AudioLines,
  CircleAlert,
} from "lucide-react";

interface AudioPlayerProps {
  src: string | null;
  duration: number;
  color: string;
  disabled?: boolean;
}

function formatDuration(seconds: number) {
  return seconds.toFixed(2) + "s";
}

export default function AudioPlayer({
  src,
  duration,
  color,
  disabled = false,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.75);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState("");

  const durationSeconds = duration / 1000;

  const progress = Math.min(
    100,
    durationSeconds > 0
      ? currentTime / durationSeconds * 100
      : 0
  );

  const unavailable = !src || disabled;

  async function togglePlayback() {
    const audio = audioRef.current;

    if (!audio || unavailable) return;

    setError("");

    if (!audio.paused) {
      audio.pause();
      return;
    }

    if (
      audio.ended ||
      audio.currentTime >= durationSeconds
    ) {
      audio.currentTime = 0;
    }

    try {
      audio.volume = volume;
      audio.muted = muted;

      await audio.play();
    } catch {
      setError("Unable to play this audio clip.");
    }
  }

  function replay() {
    const audio = audioRef.current;

    if (!audio || unavailable) return;

    audio.pause();
    audio.currentTime = 0;

    setCurrentTime(0);
    setPlaying(false);

    void togglePlayback();
  }

  function updateProgress() {
    const audio = audioRef.current;

    if (!audio) return;

    setCurrentTime(audio.currentTime);

    if (audio.currentTime >= durationSeconds) {
      audio.pause();
    }
  }

  function changeVolume(value: number) {
    setVolume(value);

    if (audioRef.current) {
      audioRef.current.volume = value;
    }

    if (value > 0) {
      setMuted(false);

      if (audioRef.current) {
        audioRef.current.muted = false;
      }
    }
  }

  function toggleMute() {
    const nextMuted = !muted;

    setMuted(nextMuted);

    if (audioRef.current) {
      audioRef.current.muted = nextMuted;
    }
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">

      {src && (
        <audio
          ref={audioRef}
          src={src}
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={updateProgress}
          onEnded={() => setPlaying(false)}
          onError={() => {
            setPlaying(false);
            setError("Audio could not be loaded.");
          }}
        />
      )}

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

      <div className="flex h-28 items-center justify-center">
        <AudioLines
          size={64}
          strokeWidth={1.2}
          style={{ color }}
          className={playing ? "animate-pulse" : ""}
        />
      </div>

      <div
        role="progressbar"
        aria-label="Audio playback progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
        className="h-1.5 overflow-hidden rounded-full bg-border"
      >
        <div
          className="h-full rounded-full transition-[width]"
          style={{
            width: `${progress}%`,
            backgroundColor: color,
          }}
        />
      </div>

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

      <div className="mt-5 flex items-center justify-center gap-5">

        <button
          type="button"
          disabled={unavailable}
          onClick={replay}
          aria-label="Replay audio"
          className="flex size-10 items-center justify-center rounded-lg text-muted hover:bg-surface-hover hover:text-foreground disabled:opacity-30"
        >
          <RotateCcw size={20} />
        </button>

        <button
          type="button"
          disabled={unavailable}
          onClick={() => void togglePlayback()}
          aria-label={playing ? "Pause audio" : "Play audio"}
          style={{ backgroundColor: color }}
          className="flex size-14 items-center justify-center rounded-full text-background transition hover:brightness-110 disabled:opacity-30"
        >
          {playing ? (
            <Pause size={25} fill="currentColor" />
          ) : (
            <Play size={25} fill="currentColor" />
          )}
        </button>

        <button
          type="button"
          disabled={unavailable}
          onClick={toggleMute}
          aria-label={muted ? "Unmute audio" : "Mute audio"}
          className="flex size-10 items-center justify-center rounded-lg text-muted hover:bg-surface-hover hover:text-foreground disabled:opacity-30"
        >
          {muted ? (
            <VolumeX size={20} />
          ) : (
            <Volume2 size={20} />
          )}
        </button>

      </div>

      <div className="mx-auto mt-4 flex max-w-32 items-center">
        <input
          type="range"
          aria-label="Audio volume"
          min={0}
          max={1}
          step={0.05}
          value={muted ? 0 : volume}
          disabled={unavailable}
          onChange={(event) =>
            changeVolume(Number(event.target.value))
          }
          style={{ accentColor: color }}
          className="w-full disabled:opacity-30"
        />
      </div>

      {!src && (
        <p className="mt-5 text-center text-xs text-muted">
          Audio is not configured for this challenge.
        </p>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-center justify-center gap-2 text-xs text-red-400"
        >
          <CircleAlert size={15} />
          {error}
        </div>
      )}

    </section>
  );
}
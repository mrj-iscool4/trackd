"use client";

import { useState, useTransition } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  Play,
  LoaderCircle,
  CircleAlert,
  CircleCheck,
  Clock,
  Zap,
  Headphones,
} from "lucide-react";

import {
  getDifficulty,
  type DifficultyId,
} from "@/config/difficulties";

import { startGame } from "../actions";

import type { GameSession } from "@/types/game";

interface GameClientProps {
  difficulty: DifficultyId;
}

export default function GameClient({
  difficulty,
}: GameClientProps) {
  const config = getDifficulty(difficulty);
  const Icon = config.icon;

  const [session, setSession] =
    useState<GameSession | null>(null);

  const [error, setError] = useState("");

  const [pending, startTransition] =
    useTransition();

  function handleStart() {
    setError("");

    startTransition(async () => {
      try {
        const result = await startGame(difficulty);

        if (!result.success || !result.session) {
          setError(
            result.error ?? "Unable to load challenge."
          );

          return;
        }

        setSession(result.session);
      } catch {
        setError("Unable to load challenge.");
      }
    });
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-8">

      <Link
        href="/play"
        className="inline-flex items-center gap-2 text-sm text-muted transition hover:text-foreground"
      >
        <ArrowLeft size={16} />
        Daily challenges
      </Link>

      <section className="mt-6 rounded-xl border border-border bg-surface p-6 sm:p-8">

        <div
          className="mx-auto flex size-16 items-center justify-center rounded-2xl"
          style={{
            color: config.color,
            backgroundColor: `${config.color}15`,
          }}
        >
          <Icon size={32} />
        </div>

        <h1
          className="mt-5 text-center text-3xl font-bold tracking-tight"
          style={{ color: config.color }}
        >
          {config.name}
        </h1>

        <p className="mt-2 text-center text-sm text-muted">
          {config.description}
        </p>

        <div className="mt-6 grid grid-cols-3 gap-3">

          {[
            {
              icon: Headphones,
              label: "Initial clip",
              value: `${config.audioDurations[0] / 1000}s`,
            },
            {
              icon: Clock,
              label: "Attempts",
              value: "6",
            },
            {
              icon: Zap,
              label: "Maximum XP",
              value: config.xpReward.toLocaleString("en-GB"),
            },
          ].map((item) => {
            const ItemIcon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-lg border border-border bg-background p-3 text-center"
              >
                <ItemIcon
                  size={18}
                  className="mx-auto text-muted"
                />

                <p className="mt-2 text-lg font-semibold">
                  {item.value}
                </p>

                <p className="mt-1 text-xs text-muted">
                  {item.label}
                </p>
              </div>
            );
          })}

        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 flex items-center gap-3 rounded-lg border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-400"
          >
            <CircleAlert size={18} />
            {error}
          </div>
        )}

        {!session ? (
          <button
            type="button"
            disabled={pending}
            onClick={handleStart}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-background transition hover:bg-primary-hover disabled:opacity-50"
          >
            {pending ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <Play size={17} />
            )}

            {pending
              ? "Loading challenge..."
              : "Start or resume challenge"}
          </button>
        ) : (
          <div className="mt-6 rounded-lg border border-primary/20 bg-primary-muted p-4">

            <div className="flex items-center gap-2 font-medium text-primary">
              <CircleCheck size={18} />
              Challenge loaded
            </div>

            <div className="mt-4 space-y-2 text-sm text-muted">

              <p>
                Status: {session.status.replaceAll("_", " ")}
              </p>

              <p>
                Attempts used: {session.attemptsUsed}/6
              </p>

              <p>
                Potential XP: {session.potentialXP}
              </p>

              {session.status !== "in_progress" && (
                <p>
                  XP earned: {session.xpEarned}
                </p>
              )}

            </div>

            <p className="mt-4 text-xs text-muted">
              Gameplay audio and guess controls are
              currently under development.
            </p>

          </div>
        )}

      </section>

    </div>
  );
}
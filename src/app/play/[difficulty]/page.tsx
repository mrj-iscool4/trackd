import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";

import Link from "next/link";

import {
  ShieldAlert,
  ArrowLeft,
  LockKeyhole,
} from "lucide-react";

import { getCurrentUser } from "@/lib/auth";
import { getGameplayAccess } from "@/lib/security/access";

import {
  isDifficultyId,
  getDifficulty,
} from "@/config/difficulties";

import AccessNotice from "@/components/staff/AccessNotice";
import MaintenanceGate from "@/components/security/MaintenanceGate";

import GameClient from "./GameClient";

// ─────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────

interface GamePageProps {
  params: Promise<{
    difficulty: string;
  }>;
}

// ─────────────────────────────────────────
// METADATA
// ─────────────────────────────────────────

export async function generateMetadata({
  params,
}: GamePageProps) {
  const { difficulty } = await params;

  return {
    title: isDifficultyId(difficulty)
      ? `${getDifficulty(difficulty).name} | Trackd`
      : "Challenge | Trackd",
  };
}

// ─────────────────────────────────────────
// RESTRICTED GAMEPLAY
// ─────────────────────────────────────────

function RestrictedGameplay({
  testing = false,
}: {
  testing?: boolean;
}) {
  const Icon = testing
    ? LockKeyhole
    : ShieldAlert;

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-xl items-center justify-center px-6 py-12">

      <section className="w-full space-y-5 rounded-xl border border-border bg-surface p-8 text-center">

        <div className="mx-auto flex size-16 items-center justify-center rounded-xl border border-border bg-background">

          <Icon
            size={28}
            className="text-muted"
          />

        </div>

        <h1 className="text-xl font-semibold">
          {testing
            ? "Gameplay coming soon"
            : "Challenge unavailable"}
        </h1>

        <p className="text-sm leading-relaxed text-muted">
          {testing
            ? "Trackd's daily challenges are currently undergoing private testing and are not yet available to the public."
            : "You cannot access this challenge at the moment."}
        </p>

        <Link
          href="/play"
          className="
            inline-flex items-center justify-center gap-2
            rounded-lg border border-border px-4 py-3
            text-sm text-muted transition-colors
            hover:bg-surface-hover hover:text-foreground
          "
        >
          <ArrowLeft size={16} />
          Return to daily challenges
        </Link>

      </section>

    </div>
  );
}

// ─────────────────────────────────────────
// GAME CONTENT
// ─────────────────────────────────────────

async function GameContent({
  params,
}: GamePageProps) {
  await connection();

  const { difficulty } = await params;

  // Validate difficulty.

  if (!isDifficultyId(difficulty)) {
    notFound();
  }

  // Validate authentication.

  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Require completed account setup.

  if (!user.setupCompleted) {
    redirect("/account/setup");
  }

  // Enforce account restrictions and platform settings.

const access = await getGameplayAccess();

if (
  access.reason === "legal_requirements_required"
) {
  redirect("/account/eligibility");
}

if (!access.allowed) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-6 px-6 py-10">

        <AccessNotice />

        <RestrictedGameplay />

      </div>
    );
  }

  // Temporary private gameplay restriction.
  // Keep this enabled until public release is approved.

  if (user.role !== "owner") {
    return <RestrictedGameplay testing />;
  }

  // Only authorised players reach GameClient.

  return (
    <GameClient
      key={difficulty}
      difficulty={difficulty}
      testMode={user.role === "owner"}
    />
  );
}

// ─────────────────────────────────────────
// LOADING SKELETON
// ─────────────────────────────────────────

function GameSkeleton() {
  return (
    <div className="mx-auto w-full max-w-2xl animate-pulse space-y-6 px-6 py-12">

      <div className="h-10 w-48 rounded-lg bg-surface" />

      <div className="h-72 rounded-xl bg-surface" />

      <div className="h-56 rounded-xl bg-surface" />

    </div>
  );
}

// ─────────────────────────────────────────
// PAGE EXPORT
// ─────────────────────────────────────────

export default function GamePage(
  props: GamePageProps
) {
  return (
    <Suspense fallback={<GameSkeleton />}>

      <MaintenanceGate>

        <GameContent {...props} />

      </MaintenanceGate>

    </Suspense>
  );
}
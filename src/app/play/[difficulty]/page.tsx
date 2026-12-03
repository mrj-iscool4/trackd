import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";

import {
  isDifficultyId,
  getDifficulty,
} from "@/config/difficulties";

import GameClient from "./GameClient";

interface GamePageProps {
  params: Promise<{
    difficulty: string;
  }>;
}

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

async function GameContent({
  params,
}: GamePageProps) {
  const { difficulty } = await params;

  if (!isDifficultyId(difficulty)) {
    notFound();
  }

  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  if (!user.setupCompleted) {
    redirect("/account/setup");
  }

  return (
<GameClient
  key={difficulty}
  difficulty={difficulty}
  testMode={user.role === "owner"}
/>
  );
}

export default function GamePage(
  props: GamePageProps
) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-2xl animate-pulse space-y-6 px-6 py-12">
          <div className="h-10 w-48 rounded-lg bg-surface" />
          <div className="h-72 rounded-xl bg-surface" />
          <div className="h-56 rounded-xl bg-surface" />
        </div>
      }
    >
      <GameContent {...props} />
    </Suspense>
  );
}
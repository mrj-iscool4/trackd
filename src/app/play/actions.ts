"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { isDifficultyId } from "@/config/difficulties";

import type {
  GameSession,
  GuessResponse,
} from "@/types/game";

interface StartGameResponse {
  success: boolean;
  error?: string;
  session?: GameSession;
}

const guessSchema = z.object({
  sessionId: z.string().uuid(),

  expectedAttempt: z.number()
    .int()
    .min(1)
    .max(6),

  trackId: z.string()
    .regex(/^[0-9]{1,20}$/)
    .nullable(),
});

function getGameplayError(message: string): string {
  const allowedErrors = [
    "Authentication required",
    "Account setup required",
    "Invalid difficulty",
    "Challenge unavailable",
    "Game session not found",
    "Game already completed",
    "Challenge has expired",
    "No attempts remaining",
    "Game state has changed. Refresh and try again",
    "Invalid track identifier",
    "Track already guessed",
  ];

  return allowedErrors.includes(message)
    ? message
    : "Something went wrong. Please try again.";
}

// START OR RESUME GAME

export async function startGame(
  difficulty: string
): Promise<StartGameResponse> {
  if (!isDifficultyId(difficulty)) {
    return {
      success: false,
      error: "Invalid difficulty.",
    };
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      success: false,
      error: "You must be signed in.",
    };
  }

  const { data, error } = await supabase.rpc(
    "start_daily_game",
    {
      p_difficulty_id: difficulty,
    }
  );

  if (error) {
    console.error("Start game error:", error);

    return {
      success: false,
      error: getGameplayError(error.message),
    };
  }

  revalidatePath("/play");

  return {
    success: true,
    session: data as GameSession,
  };
}

// SUBMIT GUESS OR SKIP

export async function submitGuess(
  sessionId: string,
  expectedAttempt: number,
  trackId: string | null
): Promise<GuessResponse> {
  const parsed = guessSchema.safeParse({
    sessionId,
    expectedAttempt,
    trackId,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Invalid guess submission.",
    };
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      success: false,
      error: "You must be signed in.",
    };
  }

  const { data, error } = await supabase.rpc(
    "submit_game_guess",
    {
      p_session_id: parsed.data.sessionId,
      p_expected_attempt: parsed.data.expectedAttempt,
      p_track_id: parsed.data.trackId,
    }
  );

  if (error) {
    console.error("Submit guess error:", error);

    return {
      success: false,
      error: getGameplayError(error.message),
    };
  }

  revalidatePath("/", "layout");

  return data as GuessResponse;
}
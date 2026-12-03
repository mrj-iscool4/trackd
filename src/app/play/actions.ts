"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { isDifficultyId } from "@/config/difficulties";
import { getGameplayAccess } from "@/lib/security/access";

import type {
  GameSession,
  GuessResponse,
} from "@/types/game";

// ─────────────────────────────────────
// TYPES
// ─────────────────────────────────────

interface StartGameResponse {
  success: boolean;
  error?: string;
  session?: GameSession;
}

type GameplayAuthorisation =
  | {
      allowed: true;
      supabase: Awaited<ReturnType<typeof createClient>>;
    }
  | {
      allowed: false;
      error: string;
    };

// ─────────────────────────────────────
// VALIDATION
// ─────────────────────────────────────

const guessSchema = z.object({
  sessionId: z.uuid(),

  expectedAttempt: z.number()
    .int()
    .min(1)
    .max(6),

  trackId: z.string()
    .regex(/^[0-9]{1,20}$/)
    .nullable(),
});

const failureSchema = z.object({
  success: z.literal(false),
  error: z.string(),
  retryAfter: z.number().optional(),
});

// ─────────────────────────────────────
// SAFE ERROR HANDLING
// ─────────────────────────────────────

const SAFE_ERRORS = new Set([
  "Authentication required",
  "Account setup required",
  "Account restricted",
  "Invalid difficulty",
  "Challenge unavailable",
  "Game session not found",
  "Game already completed",
  "Challenge has expired",
  "No attempts remaining",
  "Game state has changed. Refresh and try again",
  "Invalid track identifier",
  "Track already guessed",
  "Gameplay is currently unavailable",
  "Gameplay is currently in development",
  "Too many game requests",
  "Too many guesses",
  "Unable to start challenge",
  "Unable to submit guess",
  "Legal requirements incomplete",
]);

function getGameplayError(
  message: string,
  retryAfter?: number
): string {
  if (
    typeof retryAfter === "number" &&
    Number.isFinite(retryAfter) &&
    retryAfter > 0
  ) {
    return `Too many requests. Try again in ${
      Math.ceil(retryAfter)
    } seconds.`;
  }

  return SAFE_ERRORS.has(message)
    ? message
    : "Something went wrong. Please try again.";
}

// ─────────────────────────────────────
// AUTHORISATION
// ─────────────────────────────────────

async function authoriseGameplay():
  Promise<GameplayAuthorisation> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        allowed: false,
        error: "You must be signed in.",
      };
    }

    const {
      data: isOwner,
      error: ownerError,
    } = await supabase.rpc("is_owner");

    if (ownerError || isOwner !== true) {
      return {
        allowed: false,
        error: "Gameplay is currently restricted.",
      };
    }

const access = await getGameplayAccess();

if (!access.allowed) {
  if (
    access.reason === "legal_requirements_required"
  ) {
    return {
      allowed: false,
      error:
        "Please complete your account requirements before playing.",
    };
  }

  return {
    allowed: false,
    error:
      access.reason === "account_restricted"
        ? "Your account is restricted from gameplay."
        : "Gameplay is currently unavailable.",
  };
}

    // Rate limiting is enforced atomically
    // by the gameplay RPCs.

    return {
      allowed: true,
      supabase,
    };

  } catch (error) {
    console.error(
      "[GAMEPLAY] Authorisation failed:",
      error
    );

    return {
      allowed: false,
      error: "Gameplay is temporarily unavailable.",
    };
  }
}

// ─────────────────────────────────────
// PAGE REFRESH
// ─────────────────────────────────────

function refreshGameplayPages() {
  try {
    revalidatePath("/", "layout");

  } catch (error) {
    console.error(
      "[GAMEPLAY] Page refresh failed:",
      error
    );
  }
}

// ─────────────────────────────────────
// START OR RESUME GAME
// ─────────────────────────────────────

export async function startGame(
  difficulty: string
): Promise<StartGameResponse> {

  if (
    typeof difficulty !== "string" ||
    !isDifficultyId(difficulty)
  ) {
    return {
      success: false,
      error: "Invalid difficulty.",
    };
  }

  const access = await authoriseGameplay();

  if (!access.allowed) {
    return {
      success: false,
      error: access.error,
    };
  }

  try {
    const { data, error } =
      await access.supabase.rpc(
        "start_daily_game",
        {
          p_difficulty_id: difficulty,
        }
      );

    if (error) {
      console.error(
        "[GAMEPLAY] Start failed:",
        error.code
      );

      return {
        success: false,
        error: getGameplayError(error.message),
      };
    }

    const failure = failureSchema.safeParse(data);

    if (failure.success) {
      return {
        success: false,
        error: getGameplayError(
          failure.data.error,
          failure.data.retryAfter
        ),
      };
    }

    if (
      !data ||
      typeof data !== "object" ||
      Array.isArray(data) ||
      !z.uuid().safeParse(data.id).success ||
      !data.challenge
    ) {
      return {
        success: false,
        error: "Unable to retrieve game session.",
      };
    }

    refreshGameplayPages();

    return {
      success: true,
      session: data as GameSession,
    };

  } catch (error) {
    console.error(
      "[GAMEPLAY] Unexpected start failure:",
      error
    );

    return {
      success: false,
      error: "Unable to start challenge.",
    };
  }
}

// ─────────────────────────────────────
// SUBMIT GUESS OR SKIP
// ─────────────────────────────────────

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

  const access = await authoriseGameplay();

  if (!access.allowed) {
    return {
      success: false,
      error: access.error,
    };
  }

  try {
    const { data, error } =
      await access.supabase.rpc(
        "submit_game_guess",
        {
          p_session_id: parsed.data.sessionId,
          p_expected_attempt: parsed.data.expectedAttempt,
          p_track_id: parsed.data.trackId,
        }
      );

    if (error) {
      console.error(
        "[GAMEPLAY] Guess failed:",
        error.code
      );

      return {
        success: false,
        error: getGameplayError(error.message),
      };
    }

    const failure = failureSchema.safeParse(data);

    if (failure.success) {
      return {
        success: false,
        error: getGameplayError(
          failure.data.error,
          failure.data.retryAfter
        ),
      };
    }

    if (
      !data ||
      typeof data !== "object" ||
      Array.isArray(data) ||
      data.success !== true ||
      !data.session
    ) {
      return {
        success: false,
        error:
          "Unable to confirm your guess. Refresh before retrying.",
      };
    }

    refreshGameplayPages();

    return data as GuessResponse;

  } catch (error) {
    console.error(
      "[GAMEPLAY] Unexpected guess failure:",
      error
    );

    return {
      success: false,
      error:
        "Unable to confirm your guess. Refresh before retrying.",
    };
  }
}
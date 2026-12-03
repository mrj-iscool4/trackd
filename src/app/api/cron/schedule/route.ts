import {
  NextRequest,
  NextResponse,
} from "next/server";

import { timingSafeEqual } from "node:crypto";

import { runScheduler } from "@/lib/scheduler/engine";
import { createAdminClient } from "@/lib/supabase/admin";

export const maxDuration = 300;

// ─────────────────────────────────────
// AUTHORISATION
// ─────────────────────────────────────

function isAuthorised(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization");

  if (!secret || !authorization) {
    return false;
  }

  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(authorization);

  if (expected.length !== received.length) {
    return false;
  }

  return timingSafeEqual(expected, received);
}

// ─────────────────────────────────────
// CRON HANDLER
// ─────────────────────────────────────

export async function GET(request: NextRequest) {
  const headers = {
    "Cache-Control": "no-store",
  };

  if (!isAuthorised(request)) {
    return NextResponse.json(
      {
        success: false,
        error: "Unauthorised.",
      },
      {
        status: 401,
        headers,
      }
    );
  }

  let seasons: unknown = null;
  let seasonError: string | null = null;

  // ───────────────────────────────────
  // PROCESS COMPETITIVE SEASONS
  // ───────────────────────────────────

  try {
    if (
      process.env.COMPETITIVE_SEASONS_ENABLED === "true"
    ) {
      const supabase = createAdminClient();

      const { data, error } = await supabase.rpc(
        "process_competitive_seasons"
      );

      if (error) {
        throw error;
      }

      seasons = {
        enabled: true,
        result: data,
      };
    } else {
      seasons = {
        enabled: false,
        message: "Automatic season processing disabled.",
      };
    }
  } catch (error) {
    console.error(
      "[CRON] Season processing failed:",
      error
    );

    seasonError =
      "Unable to process competitive seasons.";
  }

  // ───────────────────────────────────
  // PROCESS DAILY CHALLENGES
  // ───────────────────────────────────

  try {
    const scheduler = await runScheduler();

    const success =
      scheduler.success && seasonError === null;

    const status =
      scheduler.status === "failed" ||
      seasonError !== null
        ? 500
        : 200;

    return NextResponse.json(
      {
        ...scheduler,
        success,
        seasons,
        seasonError,
      },
      {
        status,
        headers,
      }
    );
  } catch (error) {
    console.error(
      "[CRON] Scheduler execution failed:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error: "Scheduler execution failed.",
        seasons,
        seasonError,
      },
      {
        status: 500,
        headers,
      }
    );
  }
}
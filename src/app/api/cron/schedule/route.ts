import {
  NextRequest,
  NextResponse,
} from "next/server";

import { timingSafeEqual } from "node:crypto";

import { runScheduler } from "@/lib/scheduler/engine";
import { createAdminClient } from "@/lib/supabase/admin";

export const maxDuration = 300;

function isAuthorised(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;

  const authorization =
    request.headers.get("authorization");

  if (!secret || !authorization) {
    return false;
  }

  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(authorization);

  return (
    expected.length === received.length &&
    timingSafeEqual(expected, received)
  );
}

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
  let notifications: unknown = null;

  let seasonError: string | null = null;
  let notificationError: string | null = null;

  // COMPETITIVE SEASONS

  try {
    if (
      process.env.COMPETITIVE_SEASONS_ENABLED === "true"
    ) {
      const supabase = createAdminClient();

      const { data, error } = await supabase.rpc(
        "process_competitive_seasons"
      );

      if (error) throw error;

      seasons = {
        enabled: true,
        result: data,
      };
    } else {
      seasons = {
        enabled: false,
      };
    }
  } catch (error) {
    console.error("[CRON] Season processing failed:", error);

    seasonError =
      "Unable to process competitive seasons.";
  }

  // DAILY CHALLENGES

  let scheduler: Awaited<ReturnType<typeof runScheduler>>;

  try {
    scheduler = await runScheduler();

  } catch (error) {
    console.error("[CRON] Scheduler failed:", error);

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

  // AUTOMATIC NOTIFICATIONS

  try {
    if (
      process.env.AUTOMATIC_NOTIFICATIONS_ENABLED === "true"
    ) {
      const supabase = createAdminClient();

      const { data, error } = await supabase.rpc(
        "process_automatic_notifications"
      );

      if (error) throw error;

      notifications = {
        enabled: true,
        result: data,
      };
    } else {
      notifications = {
        enabled: false,
      };
    }
  } catch (error) {
    console.error("[CRON] Notification processing failed:", error);

    notificationError =
      "Unable to process automatic notifications.";
  }

  const failed =
    scheduler.status === "failed" ||
    seasonError !== null ||
    notificationError !== null;

  return NextResponse.json(
    {
      ...scheduler,

      success: scheduler.success && !failed,

      seasons,
      seasonError,

      notifications,
      notificationError,
    },
    {
      status: failed ? 500 : 200,
      headers,
    }
  );
}
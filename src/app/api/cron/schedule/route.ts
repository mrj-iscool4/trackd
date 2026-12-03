import {
  NextRequest,
  NextResponse,
} from "next/server";

import {
  timingSafeEqual,
} from "node:crypto";

import {
  runScheduler,
} from "@/lib/scheduler/engine";

export const maxDuration = 300;

function isAuthorised(
  request: NextRequest
): boolean {
  const secret = process.env.CRON_SECRET;

  const header = request.headers.get(
    "authorization"
  );

  if (!secret || !header) {
    return false;
  }

  const received = Buffer.from(header);

  const expected = Buffer.from(
    `Bearer ${secret}`
  );

  if (
    received.length !== expected.length
  ) {
    return false;
  }

  return timingSafeEqual(
    received,
    expected
  );
}

export async function GET(
  request: NextRequest
) {
  const headers = {
    "Cache-Control": "private, no-store",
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

  try {
    const result = await runScheduler();

    return NextResponse.json(
      result,
      {
        status:
          result.status === "failed"
            ? 500
            : 200,

        headers,
      }
    );
  } catch (error) {
    console.error(
      "Scheduler execution failed:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error: "Scheduler execution failed.",
      },
      {
        status: 500,
        headers,
      }
    );
  }
}
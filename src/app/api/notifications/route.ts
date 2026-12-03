import {
  NextResponse,
  connection,
} from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { getNotifications } from "@/lib/notifications/server";

// ─────────────────────────────────────
// CONFIGURATION
// ─────────────────────────────────────

const NOTIFICATION_LIMIT = 5;

const NO_CACHE = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
  "Cross-Origin-Resource-Policy": "same-origin",
};

// ─────────────────────────────────────
// ERROR RESPONSES
// ─────────────────────────────────────

function errorResponse(
  message: string,
  status: number,
  headers: Record<string, string> = {}
) {
  return NextResponse.json(
    {
      error: message,
    },
    {
      status,
      headers: {
        ...NO_CACHE,
        ...headers,
      },
    }
  );
}

// ─────────────────────────────────────
// NOTIFICATION RETRIEVAL
// ─────────────────────────────────────

export async function GET() {
    await connection();
  try {
    // ─────────────────────────────────
    // AUTHENTICATION
    // ─────────────────────────────────

    const user = await getCurrentUser();

    if (!user) {
      return errorResponse(
        "Authentication required.",
        401
      );
    }

    // ─────────────────────────────────
    // DISTRIBUTED RATE LIMIT
    // ─────────────────────────────────

    const rateLimit = await consumeRateLimit(
      "notifications.read"
    );

    if (!rateLimit.allowed) {
      const retryAfter = Math.max(
        1,
        Math.ceil(rateLimit.retryAfter || 60)
      );

      return errorResponse(
        "Too many requests. Please try again shortly.",
        429,
        {
          "Retry-After": String(retryAfter),
        }
      );
    }

    // ─────────────────────────────────
    // RETRIEVE PLAYER NOTIFICATIONS
    // ─────────────────────────────────

    const data = await getNotifications(
      NOTIFICATION_LIMIT,
      0
    );

    // Validate the response structure.

    if (
      !data ||
      !Array.isArray(data.notifications) ||
      typeof data.unreadCount !== "number" ||
      typeof data.totalCount !== "number"
    ) {
      console.error(
        "[NOTIFICATIONS] Invalid notification response."
      );

      return errorResponse(
        "Unable to retrieve notifications.",
        500
      );
    }

    // ─────────────────────────────────
    // SUCCESS RESPONSE
    // ─────────────────────────────────

    return NextResponse.json(data, {
      status: 200,
      headers: NO_CACHE,
    });

  } catch (error) {
    console.error(
      "[NOTIFICATIONS] Request failed:",
      error
    );

    return errorResponse(
      "Unable to retrieve notifications.",
      500
    );
  }
}
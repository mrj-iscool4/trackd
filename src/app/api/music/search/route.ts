import {
  NextRequest,
  NextResponse,
  connection,
} from "next/server";

import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { searchDeezer } from "@/lib/music/deezer";

import { consumeRateLimit } from "@/lib/security/rate-limit";
import { getGameplayAccess } from "@/lib/security/access";
import { logSecurityEvent } from "@/lib/security/events";

// ─────────────────────────────────────
// CONFIGURATION
// ─────────────────────────────────────

const NO_CACHE = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
  "Cross-Origin-Resource-Policy": "same-origin",
};

// ─────────────────────────────────────
// VALIDATION
// ─────────────────────────────────────

const searchSchema = z.object({
  q: z.string()
    .trim()
    .min(2)
    .max(100),

  limit: z.coerce.number()
    .int()
    .min(1)
    .max(25)
    .default(15),
});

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
      success: false,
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
// MUSIC SEARCH
// ─────────────────────────────────────

export async function GET(
  request: NextRequest
) {
await connection();

  try {
    const supabase = await createClient();

    // ─────────────────────────────────
    // AUTHENTICATION
    // ─────────────────────────────────

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return errorResponse(
        "Authentication required.",
        401
      );
    }

    // ─────────────────────────────────
    // DISTRIBUTED RATE LIMIT
    // ─────────────────────────────────

    const rateLimit = await consumeRateLimit(
      "music.search"
    );

    if (!rateLimit.allowed) {
      return errorResponse(
        "Too many searches. Please try again shortly.",
        429,
        {
          "Retry-After": String(
            Math.max(
              1,
              Math.ceil(rateLimit.retryAfter || 60)
            )
          ),
        }
      );
    }

    // ─────────────────────────────────
    // ACCOUNT AND PLATFORM ACCESS
    // ─────────────────────────────────

    const access = await getGameplayAccess();

    if (!access.allowed) {
      if (access.reason === "account_restricted") {
        await logSecurityEvent({
          userId: user.id,
          event: "restricted_account_request",

          details: {
            route: "/api/music/search",
            reason: access.reason,
          },
        });
      }

      const unavailable =
        access.reason === "service_unavailable" ||
        access.reason === "maintenance" ||
        access.reason === "gameplay_disabled";

      return errorResponse(
        "Music search is currently unavailable.",
        unavailable ? 503 : 403
      );
    }

    // ─────────────────────────────────
    // VALIDATE SEARCH PARAMETERS
    // ─────────────────────────────────

    const parsed = searchSchema.safeParse({
      q: request.nextUrl.searchParams.get("q"),

      limit:
        request.nextUrl.searchParams.get("limit") ??
        undefined,
    });

    if (!parsed.success) {
      return errorResponse(
        "Invalid search parameters.",
        400
      );
    }

    // ─────────────────────────────────
    // SEARCH MUSIC PROVIDER
    // ─────────────────────────────────

    try {
      const result = await searchDeezer(
        parsed.data.q,
        parsed.data.limit
      );

      return NextResponse.json(
        {
          ...result,
          success: true,
          provider: "deezer",
        },
        {
          status: 200,
          headers: NO_CACHE,
        }
      );

    } catch (error) {
      console.error(
        "[MUSIC SEARCH] Provider request failed:",
        error instanceof Error
          ? error.name
          : "Unknown error"
      );

      return errorResponse(
        "Music search is temporarily unavailable.",
        502
      );
    }

  } catch (error) {
    console.error(
      "[MUSIC SEARCH] Unexpected request failure:",
      error instanceof Error
        ? error.name
        : "Unknown error"
    );

    return errorResponse(
      "Music search is temporarily unavailable.",
      500
    );
  }
}

import {
  NextRequest,
  NextResponse,
  connection,
} from "next/server";

import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

import { consumeRateLimit } from "@/lib/security/rate-limit";
import { logSecurityEvent } from "@/lib/security/events";
import { getGameplayAccess } from "@/lib/security/access";

// =========================================
// CONFIGURATION
// =========================================

const MAX_AUDIO_SIZE = 5 * 1024 * 1024;
const AUDIO_BUCKET = "music-audio";

const NO_CACHE = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Referrer-Policy": "no-referrer",
};

// =========================================
// VALIDATION
// =========================================

const requestSchema = z.object({
  session: z.uuid(),

  attempt: z.string()
    .regex(/^[1-6]$/)
    .transform(Number)
    .optional(),
});

const storageClipSchema = z.object({
  storagePath: z.string().min(1).max(1024),

  duration: z.number().int().positive(),

  mimeType: z.enum([
    "audio/mpeg",
    "audio/wav",
  ]),

  attempt: z.number().int().min(1).max(6),
});

const deezerClipSchema = z.object({
  trackId: z.string().regex(/^[0-9]{1,20}$/),

  attempt: z.number().int().min(1).max(6),

  duration: z.number().int().positive(),
});

const deezerTrackSchema = z.object({
  preview: z.string().url(),
});

// =========================================
// HELPERS
// =========================================

function errorResponse(
  message: string,
  status: number,
  headers: Record<string, string> = {}
) {
  return NextResponse.json(
    { error: message },
    {
      status,
      headers: {
        ...NO_CACHE,
        ...headers,
      },
    }
  );
}

function isSafeStoragePath(
  path: string
): boolean {
  if (
    path.startsWith("/") ||
    path.includes("\\") ||
    path.includes("\0")
  ) {
    return false;
  }

  return path.split("/").every(
    (segment) =>
      segment.length > 0 &&
      segment !== "." &&
      segment !== ".."
  );
}

function isTrustedDeezerUrl(
  value: string
): boolean {
  try {
    const url = new URL(value);

    const hostname = url.hostname.toLowerCase();

    return (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      !url.port &&
      (
        hostname === "deezer.com" ||
        hostname.endsWith(".deezer.com") ||
        hostname === "dzcdn.net" ||
        hostname.endsWith(".dzcdn.net")
      )
    );
  } catch {
    return false;
  }
}

// =========================================
// DEEZER PREVIEW
// =========================================

async function getDeezerPreview(
  trackId: string
): Promise<string | null> {
  try {
    if (!/^[0-9]{1,20}$/.test(trackId)) {
      return null;
    }

    const response = await fetch(
      `https://api.deezer.com/track/${trackId}`,
      {
        cache: "no-store",
        redirect: "error",

        headers: {
          Accept: "application/json",
        },

        signal: AbortSignal.timeout(10000),
      }
    );

    if (!response.ok) {
      return null;
    }

    const result = deezerTrackSchema.safeParse(
      await response.json()
    );

    if (!result.success) {
      return null;
    }

    if (!isTrustedDeezerUrl(result.data.preview)) {
      return null;
    }

    return result.data.preview;

  } catch (error) {
    console.error(
      "[AUDIO] Deezer preview lookup failed:",
      error instanceof Error
        ? error.name
        : "Unknown error"
    );

    return null;
  }
}

// =========================================
// AUDIO REQUEST
// =========================================

export async function GET(
  request: NextRequest
) {
  await connection();

  const parsed = requestSchema.safeParse({
    session:
      request.nextUrl.searchParams.get("session"),

    attempt:
      request.nextUrl.searchParams.get("attempt") ??
      undefined,
  });

  if (!parsed.success) {
    return errorResponse(
      "Invalid audio request.",
      400
    );
  }

  try {
    const supabase = await createClient();

    // Authentication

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

    // Rate limiting

    const rateLimit =
      await consumeRateLimit("game.audio");

    if (!rateLimit.allowed) {
      return errorResponse(
        "Audio requests are temporarily limited.",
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

    // Owner-only development testing

    const {
      data: isOwner,
      error: ownerError,
    } = await supabase.rpc("is_owner");

    if (ownerError) {
      return errorResponse(
        "Audio temporarily unavailable.",
        503
      );
    }

    if (isOwner !== true) {
      await logSecurityEvent({
        userId: user.id,

        event: "unauthorised_audio_request",

        details: {
          reason: "owner_testing_required",
        },
      });

      return errorResponse(
        "Audio access denied.",
        403
      );
    }

    // Account restrictions

    const access = await getGameplayAccess();

    if (!access.allowed) {
      const unavailable =
        access.reason === "service_unavailable" ||
        access.reason === "maintenance" ||
        access.reason === "gameplay_disabled";

      return errorResponse(
        "Audio access is currently unavailable.",
        unavailable ? 503 : 403
      );
    }

    const admin = createAdminClient();

    // =====================================
    // SOURCE 1: APPROVED PRIVATE AUDIO
    // =====================================

    const {
      data: storedClip,
      error: storageError,
    } = await admin.rpc(
      "get_game_audio_clip_for_user",
      {
        p_user_id: user.id,
        p_session_id: parsed.data.session,
      }
    );

    if (!storageError) {
      const clip =
        storageClipSchema.safeParse(storedClip);

      if (!clip.success) {
        return errorResponse(
          "Invalid audio configuration.",
          500
        );
      }

      if (
        parsed.data.attempt !== undefined &&
        parsed.data.attempt !== clip.data.attempt
      ) {
        return errorResponse(
          "Game state has changed. Refresh the challenge.",
          409
        );
      }

      if (!isSafeStoragePath(clip.data.storagePath)) {
        return errorResponse(
          "Invalid audio configuration.",
          500
        );
      }

      const {
        data: audio,
        error: downloadError,
      } = await admin.storage
        .from(AUDIO_BUCKET)
        .download(clip.data.storagePath);

      if (downloadError || !audio) {
        return errorResponse(
          "Audio temporarily unavailable.",
          503
        );
      }

      if (
        audio.size === 0 ||
        audio.size > MAX_AUDIO_SIZE
      ) {
        return errorResponse(
          "Invalid audio file.",
          500
        );
      }

      return new Response(audio.stream(), {
        status: 200,

        headers: {
          ...NO_CACHE,

          "Content-Type": clip.data.mimeType,

          "Content-Length": String(audio.size),

          "Content-Disposition": "inline",

          "Accept-Ranges": "none",
        },
      });
    }

    // Never bypass unexpected security errors.

    if (storageError.message !== "Audio unavailable") {
      console.error(
        "[AUDIO] Storage lookup failed:",
        storageError.code
      );

      return errorResponse(
        "Audio access denied or unavailable.",
        403
      );
    }

    // =====================================
    // SOURCE 2: DEEZER DEVELOPMENT FALLBACK
    // =====================================

    if (process.env.DEEZER_PREVIEW_ENABLED !== "true") {
      return errorResponse(
        "No approved audio clip is available.",
        503
      );
    }

    const {
      data: deezerClip,
      error: deezerError,
    } = await admin.rpc(
      "get_deezer_game_audio_for_user",
      {
        p_user_id: user.id,
        p_session_id: parsed.data.session,
      }
    );

    if (deezerError) {
      console.error(
        "[AUDIO] Deezer session lookup failed:",
        deezerError.code
      );

      return errorResponse(
        "Audio unavailable for this session.",
        deezerError.message === "Audio unavailable"
          ? 503
          : 403
      );
    }

    const clip =
      deezerClipSchema.safeParse(deezerClip);

    if (!clip.success) {
      return errorResponse(
        "Invalid audio configuration.",
        500
      );
    }

    if (
      parsed.data.attempt !== undefined &&
      parsed.data.attempt !== clip.data.attempt
    ) {
      return errorResponse(
        "Game state has changed. Refresh the challenge.",
        409
      );
    }

    const previewUrl = await getDeezerPreview(
      clip.data.trackId
    );

    if (!previewUrl) {
      return errorResponse(
        "Deezer preview is currently unavailable.",
        503
      );
    }

    // Restore original preview playback.
    // Restricted to Owner development testing.

    return NextResponse.redirect(
      previewUrl,
      {
        status: 307,
        headers: NO_CACHE,
      }
    );

  } catch (error) {
    console.error(
      "[AUDIO] Unexpected request failure:",
      error instanceof Error
        ? error.name
        : "Unknown error"
    );

    return errorResponse(
      "Audio temporarily unavailable.",
      500
    );
  }
}

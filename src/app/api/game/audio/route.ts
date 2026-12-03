import {
  NextRequest,
  NextResponse,
} from "next/server";

import { z } from "zod";

import {
  createClient,
} from "@/lib/supabase/server";

import {
  createAdminClient,
} from "@/lib/supabase/admin";

import {
  getDeezerPreview,
} from "@/lib/music/deezer";

// ─────────────────────────────────────
// VALIDATION
// ─────────────────────────────────────

const sessionSchema = z.string().uuid();

const storageClipSchema = z.object({
  storagePath: z.string().min(1),

  duration: z.number().int().positive(),

  mimeType: z.enum([
    "audio/mpeg",
    "audio/wav",
  ]),

  attempt: z.number().int().min(1).max(6),
});

const deezerClipSchema = z.object({
  trackId: z.string().regex(/^\d{1,20}$/),

  duration: z.number().int().positive(),

  attempt: z.number().int().min(1).max(6),
});

const NO_CACHE = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};

// ─────────────────────────────────────
// ERROR RESPONSE
// ─────────────────────────────────────

function errorResponse(
  message: string,
  status: number
) {
  return NextResponse.json(
    { error: message },
    {
      status,
      headers: NO_CACHE,
    }
  );
}

// ─────────────────────────────────────
// AUDIO REQUEST
// ─────────────────────────────────────

export async function GET(
  request: NextRequest
) {
  const parsedSession = sessionSchema.safeParse(
    request.nextUrl.searchParams.get("session")
  );

  if (!parsedSession.success) {
    return errorResponse(
      "Invalid game session.",
      400
    );
  }

  try {
    const supabase = await createClient();

    // AUTHENTICATION

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return errorResponse(
        "Authentication required.",
        401
      );
    }

    // OWNER-ONLY DEVELOPMENT ACCESS

    const { data: isOwner, error: ownerError } =
      await supabase.rpc("is_owner");

    if (ownerError || isOwner !== true) {
      return errorResponse(
        "Audio access denied.",
        403
      );
    }

    // ─────────────────────────────────
    // PROVIDER 1: PRIVATE STORAGE
    // ─────────────────────────────────

    const {
      data: storedClip,
      error: storageError,
    } = await supabase.rpc(
      "get_game_audio_clip",
      {
        p_session_id: parsedSession.data,
      }
    );

    if (storageError &&
        storageError.message !== "Audio unavailable") {
      return errorResponse(
        "Audio access denied.",
        403
      );
    }

    if (!storageError && storedClip) {
      const clip =
        storageClipSchema.safeParse(storedClip);

      if (!clip.success) {
        return errorResponse(
          "Invalid audio configuration.",
          500
        );
      }

      const admin = createAdminClient();

      const {
        data: audio,
        error: downloadError,
      } = await admin.storage
        .from("music-audio")
        .download(clip.data.storagePath);

      if (
        downloadError ||
        !audio ||
        audio.size === 0 ||
        audio.size > 5 * 1024 * 1024
      ) {
        return errorResponse(
          "Unable to retrieve stored audio.",
          404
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

    // ─────────────────────────────────
    // PROVIDER 2: DEEZER
    // ─────────────────────────────────

    if (
      process.env.DEEZER_PREVIEW_ENABLED
        !== "true"
    ) {
      return errorResponse(
        "Deezer playback is not enabled.",
        503
      );
    }

    const {
      data: deezerClip,
      error: deezerError,
    } = await supabase.rpc(
      "get_deezer_game_audio",
      {
        p_session_id: parsedSession.data,
      }
    );

    if (deezerError || !deezerClip) {
      return errorResponse(
        "Audio access denied.",
        403
      );
    }

    const clip =
      deezerClipSchema.safeParse(deezerClip);

    if (!clip.success) {
      return errorResponse(
        "Invalid Deezer audio configuration.",
        500
      );
    }

    // RETRIEVE CURRENT PREVIEW URL

    const preview = await getDeezerPreview(
      clip.data.trackId
    );

    if (!preview) {
      return errorResponse(
        "No preview available for this track.",
        404
      );
    }

    // DIRECT PROVIDER PLAYBACK
    // Development only: full preview is accessible.

    return NextResponse.redirect(
      preview.url,
      {
        status: 307,
        headers: NO_CACHE,
      }
    );

  } catch (error) {
    console.error(
      "Game audio request failed:",
      error
    );

    return errorResponse(
      "Audio temporarily unavailable.",
      500
    );
  }
}
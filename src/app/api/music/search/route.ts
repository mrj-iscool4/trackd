import {
  NextRequest,
  NextResponse,
} from "next/server";

import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { searchDeezer } from "@/lib/music/deezer";

const searchSchema = z.object({
  q: z.string().trim().min(2).max(100),

  limit: z.coerce.number()
    .int()
    .min(1)
    .max(25)
    .default(15),
});

export async function GET(
  request: NextRequest
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      {
        error: "Authentication required.",
      },
      {
        status: 401,
      }
    );
  }

  const parsed = searchSchema.safeParse({
    q: request.nextUrl.searchParams.get("q"),

    limit:
      request.nextUrl.searchParams.get("limit") ??
      undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid search parameters.",
      },
      {
        status: 400,
      }
    );
  }

  try {
    const result = await searchDeezer(
      parsed.data.q,
      parsed.data.limit
    );

    return NextResponse.json({
      success: true,
      provider: "deezer",
      ...result,
    });
  } catch (error) {
    console.error("Music search failed:", error);

    return NextResponse.json(
      {
        error:
          "Music search is temporarily unavailable.",
      },
      {
        status: 502,
      }
    );
  }
}
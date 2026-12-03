
import {
  NextRequest,
  NextResponse,
} from "next/server";

import { createClient } from "@/lib/supabase/server";
import { getMyLegalStatus } from "@/lib/legal/status";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;

  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");

  if (!tokenHash || type !== "email") {
    return NextResponse.redirect(
      new URL("/auth/login?error=invalid_link", origin)
    );
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type: "email",
  });

  if (error) {
    return NextResponse.redirect(
      new URL("/auth/login?error=confirmation", origin)
    );
  }

  const legalStatus = await getMyLegalStatus();

  if (
    !legalStatus ||
    !legalStatus.requirementsCompleted
  ) {
    return NextResponse.redirect(
      new URL("/account/eligibility", origin)
    );
  }

  return NextResponse.redirect(
    new URL("/account/setup", origin)
  );
}

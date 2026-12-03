import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";

import {
  getNotifications,
} from "@/lib/notifications/server";

export async function GET() {
  const headers = {
    "Cache-Control": "private, no-store",
  };

  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorised." },
      { status: 401, headers }
    );
  }

  try {
    const data = await getNotifications(5, 0);

    return NextResponse.json(data, {
      headers,
    });
  } catch (error) {
    console.error("[NOTIFICATIONS]", error);

    return NextResponse.json(
      { error: "Unable to retrieve notifications." },
      { status: 500, headers }
    );
  }
}
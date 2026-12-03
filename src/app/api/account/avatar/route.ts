import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getGameplayAccess } from "@/lib/security/access";
import { logSecurityEvent } from "@/lib/security/events";

const MAX_FILE_SIZE = 2 * 1024 * 1024;

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function jsonError(message: string, status = 400) {
  return NextResponse.json(
    { error: message },
    { status }
  );
}

function isSameOrigin(request: NextRequest) {
  return (
    request.headers.get("origin") ===
    request.nextUrl.origin
  );
}

// Only return a storage path if it belongs to this user.

function getOwnedAvatarPath(
  url: string | null,
  userId: string
) {
  if (!url) return null;

  const prefix =
    `${process.env.NEXT_PUBLIC_SUPABASE_URL}` +
    `/storage/v1/object/public/avatars/${userId}/`;

  if (!url.startsWith(prefix)) return null;

  const filename = url.slice(prefix.length);

  if (!/^[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(filename)) {
    return null;
  }

  return `${userId}/${filename}`;
}

// Basic image signature validation.

async function isValidImage(file: File) {
  const bytes = new Uint8Array(
    await file.slice(0, 12).arrayBuffer()
  );

  if (file.type === "image/jpeg") {
    return (
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }

  if (file.type === "image/png") {
    return [137, 80, 78, 71, 13, 10, 26, 10]
      .every((value, index) => bytes[index] === value);
  }

  if (file.type === "image/webp") {
    return (
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
    );
  }

  return false;
}

// UPLOAD AVATAR

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return jsonError("Invalid request origin.", 403);
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return jsonError("Authentication required.", 401);
  }

  const access = await getGameplayAccess();
  if (!access.allowed) {
    await logSecurityEvent({
      userId: user.id,
      event: "restricted_account_request",
      details: { reason: access.reason },
    });
    return jsonError("Account changes are temporarily unavailable.", 403);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("avatar_url, username, setup_completed")
    .eq("id", user.id)
    .single();

  if (!profile?.setup_completed) {
    return jsonError("Complete your account setup first.", 403);
  }

  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    return jsonError("Invalid upload request.");
  }

  const file = formData.get("avatar");

  if (!(file instanceof File)) {
    return jsonError("No image was provided.");
  }

  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    return jsonError("Your image must be under 2 MB.");
  }

  const extension = ALLOWED_TYPES[file.type];

  if (!extension || !(await isValidImage(file))) {
    return jsonError("Only PNG, JPEG and WebP images are supported.");
  }

  const path =
    `${user.id}/${crypto.randomUUID()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(path, file, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    return jsonError("Unable to upload your image.", 500);
  }

  const { data: urlData } = supabase.storage
    .from("avatars")
    .getPublicUrl(path);

  const { data: updatedProfile, error: updateError } =
    await supabase
      .from("profiles")
      .update({
        avatar_url: urlData.publicUrl,
      })
      .eq("id", user.id)
      .select("id")
      .single();

  if (updateError || !updatedProfile) {
    await supabase.storage.from("avatars").remove([path]);

    return jsonError("Unable to update your profile.", 500);
  }

  const previousPath = getOwnedAvatarPath(
    profile.avatar_url,
    user.id
  );

  if (previousPath) {
    await supabase.storage
      .from("avatars")
      .remove([previousPath]);
  }

  revalidatePath("/", "layout");
  revalidatePath(`/profile/${profile.username}`);

  return NextResponse.json({
    avatarUrl: urlData.publicUrl,
    success: "Profile picture updated.",
  });
}

// REMOVE AVATAR

export async function DELETE(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return jsonError("Invalid request origin.", 403);
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return jsonError("Authentication required.", 401);
  }

  const access = await getGameplayAccess();
  if (!access.allowed) {
    await logSecurityEvent({
      userId: user.id,
      event: "restricted_account_request",
      details: { reason: access.reason },
    });
    return jsonError("Account changes are temporarily unavailable.", 403);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("avatar_url, username")
    .eq("id", user.id)
    .single();

  if (!profile) {
    return jsonError("Profile not found.", 404);
  }

  const { data, error } = await supabase
    .from("profiles")
    .update({
      avatar_url: null,
    })
    .eq("id", user.id)
    .select("id")
    .single();

  if (error || !data) {
    return jsonError("Unable to remove your avatar.", 500);
  }

  const path = getOwnedAvatarPath(
    profile.avatar_url,
    user.id
  );

  if (path) {
    await supabase.storage
      .from("avatars")
      .remove([path]);
  }

  revalidatePath("/", "layout");
  revalidatePath(`/profile/${profile.username}`);

  return NextResponse.json({
    success: "Profile picture removed.",
  });
}

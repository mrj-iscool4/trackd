"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import {
  Upload,
  Trash2,
  LoaderCircle,
  CircleAlert,
  CircleCheck,
} from "lucide-react";

import Avatar from "@/components/ui/Avatar";

interface AvatarUploadProps {
  avatar: string | null;
  displayName: string;
  verified: boolean;
}

export default function AvatarUpload({
  avatar,
  displayName,
  verified,
}: AvatarUploadProps) {
  const router = useRouter();

  const inputRef = useRef<HTMLInputElement>(null);

  const [currentAvatar, setCurrentAvatar] = useState(avatar);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function uploadAvatar(file: File) {
    setError("");
    setSuccess("");

    if (file.size > 2 * 1024 * 1024) {
      setError("Your image must be under 2 MB.");
      return;
    }

    if (
      !["image/png", "image/jpeg", "image/webp"]
        .includes(file.type)
    ) {
      setError("Please select a PNG, JPEG or WebP image.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("avatar", file);

      const response = await fetch("/api/account/avatar", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Upload failed.");
      }

      setCurrentAvatar(data.avatarUrl);
      setSuccess("Profile picture updated.");

      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to upload your image."
      );
    } finally {
      setLoading(false);
    }
  }

  async function removeAvatar() {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/account/avatar", {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Removal failed.");
      }

      setCurrentAvatar(null);
      setSuccess("Profile picture removed.");

      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to remove your image."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="border-b border-border px-6 py-4">
        <h2 className="text-base font-semibold">
          Profile picture
        </h2>

        <p className="mt-1 text-sm text-muted">
          Choose how you appear to other players.
        </p>
      </div>

      <div className="p-6">
        <div className="flex flex-wrap items-center gap-6">
          <Avatar
            src={currentAvatar}
            name={displayName}
            verified={verified}
            size="xl"
          />

          <div className="flex-1">
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              disabled={loading}
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];

                if (file) {
                  void uploadAvatar(file);
                }

                event.target.value = "";
              }}
            />

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => inputRef.current?.click()}
                className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-background transition hover:bg-primary-hover disabled:opacity-50"
              >
                {loading ? (
                  <LoaderCircle
                    size={16}
                    className="animate-spin"
                  />
                ) : (
                  <Upload size={16} />
                )}

                Upload image
              </button>

              <button
                type="button"
                disabled={loading || !currentAvatar}
                onClick={removeAvatar}
                className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-muted transition hover:border-red-500/30 hover:text-red-400 disabled:opacity-40"
              >
                <Trash2 size={16} />
                Remove
              </button>
            </div>

            <p className="mt-3 text-xs text-muted">
              PNG, JPEG or WebP. Maximum file size: 2 MB.
            </p>

            <p className="mt-1 text-xs text-subtle">
              A square image is recommended.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-400"
          >
            <CircleAlert size={17} />
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-5 flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm text-primary"
          >
            <CircleCheck size={17} />
            {success}
          </div>
        )}
      </div>
    </section>
  );
}
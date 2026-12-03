"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  Save,
  LoaderCircle,
  CircleAlert,
  CircleCheck,
} from "lucide-react";

import {
  updateProfile,
  type SettingsState,
} from "@/app/account/settings/actions";

interface EditProfileFormProps {
  username: string;
  displayName: string;
  bio: string | null;
}

const initialState: SettingsState = {};

const inputClass =
  "w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-subtle outline-none transition focus:border-primary focus:ring-1 focus:ring-primary";

export default function EditProfileForm({
  username,
  displayName,
  bio,
}: EditProfileFormProps) {
  const router = useRouter();

  const [currentUsername, setCurrentUsername] =
    useState(username);

  const [currentDisplayName, setCurrentDisplayName] =
    useState(displayName);

  const [currentBio, setCurrentBio] =
    useState(bio ?? "");

  const [state, formAction, pending] =
    useActionState(updateProfile, initialState);

  const changed =
    currentUsername !== username ||
    currentDisplayName !== displayName ||
    currentBio !== (bio ?? "");

  useEffect(() => {
    if (state.success) {
      router.refresh();
    }
  }, [state, router]);

  function resetChanges() {
    setCurrentUsername(username);
    setCurrentDisplayName(displayName);
    setCurrentBio(bio ?? "");
  }

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="border-b border-border px-6 py-4">
        <h2 className="text-base font-semibold">
          Public profile
        </h2>

        <p className="mt-1 text-sm text-muted">
          Manage the information displayed on your profile.
        </p>
      </div>

      <form action={formAction}>
        <div className="space-y-6 p-6">

          {/* Display name */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="displayName"
                className="text-sm font-medium"
              >
                Display name
              </label>

              <span className="text-xs tabular-nums text-subtle">
                {currentDisplayName.length}/32
              </span>
            </div>

            <input
              id="displayName"
              name="displayName"
              value={currentDisplayName}
              onChange={(event) =>
                setCurrentDisplayName(event.target.value)
              }
              minLength={1}
              maxLength={32}
              required
              disabled={pending}
              className={inputClass}
            />

            <p className="mt-2 text-xs text-muted">
              Your display name appears throughout Trackd.
            </p>
          </div>

          {/* Username */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="username"
                className="text-sm font-medium"
              >
                Username
              </label>

              <span className="text-xs tabular-nums text-subtle">
                {currentUsername.length}/24
              </span>
            </div>

            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted">
                @
              </span>

              <input
                id="username"
                name="username"
                value={currentUsername}
                onChange={(event) =>
                  setCurrentUsername(
                    event.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9_]/g, "")
                  )
                }
                minLength={3}
                maxLength={24}
                pattern="[a-z0-9_]{3,24}"
                disabled={pending}
                required
                className={`${inputClass} pl-9`}
              />
            </div>

            <p className="mt-2 text-xs text-muted">
              Your profile URL: /profile/{currentUsername}
            </p>

            {currentUsername !== username && (
              <p className="mt-2 text-xs text-amber-400">
                Changing your username will change your
                public profile URL.
              </p>
            )}
          </div>

          {/* Biography */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="bio"
                className="text-sm font-medium"
              >
                Biography
              </label>

              <span className="text-xs tabular-nums text-subtle">
                {currentBio.length}/250
              </span>
            </div>

            <textarea
              id="bio"
              name="bio"
              value={currentBio}
              onChange={(event) =>
                setCurrentBio(event.target.value)
              }
              placeholder="Tell other players about yourself..."
              maxLength={250}
              rows={4}
              disabled={pending}
              className={`${inputClass} resize-y`}
            />

            <p className="mt-2 text-xs text-muted">
              Your biography is publicly visible.
            </p>
          </div>

          {state.error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-400"
            >
              <CircleAlert size={17} />
              {state.error}
            </div>
          )}

          {state.success && !changed && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm text-primary"
            >
              <CircleCheck size={17} />
              {state.success}
            </div>
          )}
        </div>

        {/* Form actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-6 py-4">
          <span className="text-xs text-muted">
            {changed ? "Unsaved changes" : "All changes saved"}
          </span>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={resetChanges}
              disabled={!changed || pending}
              className="rounded-lg px-4 py-2.5 text-sm font-medium text-muted transition hover:text-foreground disabled:opacity-40"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!changed || pending}
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-background transition hover:bg-primary-hover disabled:opacity-40"
            >
              {pending ? (
                <LoaderCircle
                  size={16}
                  className="animate-spin"
                />
              ) : (
                <Save size={16} />
              )}

              {pending ? "Saving..." : "Save changes"}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
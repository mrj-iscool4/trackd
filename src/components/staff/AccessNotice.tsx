import { connection } from "next/server";
import Link from "next/link";

import {
  ShieldAlert,
  Wrench,
} from "lucide-react";

import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function AccessNotice() {
  await connection();

  const user = await getCurrentUser();
  const supabase = await createClient();

  const [settingsResult, restrictionResult] =
    await Promise.all([
      supabase.rpc("get_platform_settings"),

      user
        ? supabase.rpc("get_my_account_restriction")
        : Promise.resolve({
            data: null,
            error: null,
          }),
    ]);

  if (settingsResult.error || restrictionResult.error) {
    console.error(
      "[ACCESS] Unable to retrieve access settings",
      settingsResult.error,
      restrictionResult.error
    );

    return (
      <div className="rounded-xl border border-border bg-surface p-4 text-sm text-muted">
        Platform availability could not be checked.
      </div>
    );
  }

  const settings = settingsResult.data;
  const restriction = restrictionResult.data;

  if (restriction) {
    return (
      <section className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">

        <div className="flex items-center gap-3 text-red-400">
          <ShieldAlert size={24} />

          <h2 className="font-semibold">
            {restriction.type === "ban"
              ? "Account banned"
              : "Account suspended"}
          </h2>
        </div>

        <p className="mt-3 text-sm text-muted">
          Your account is restricted from gameplay.
        </p>

        <p className="mt-3 text-sm">
          Reason: {restriction.reason}
        </p>

        <p className="mt-2 text-xs text-muted">
          {restriction.expiresAt
            ? `Expires: ${new Date(restriction.expiresAt).toISOString()}`
            : "This restriction does not expire automatically."}
        </p>

      </section>
    );
  }

  if (
    settings?.maintenanceMode &&
    user?.role !== "owner"
  ) {
    return (
      <section className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-6">

        <div className="flex items-center gap-3 text-amber-400">
          <Wrench size={24} />

          <h2 className="font-semibold">
            Scheduled maintenance
          </h2>
        </div>

        <p className="mt-3 text-sm text-muted">
          {settings.maintenanceMessage}
        </p>

        <Link
          href="/notifications"
          className="mt-4 inline-block text-sm text-primary"
        >
          View service announcements
        </Link>

      </section>
    );
  }

  if (
    settings?.gameplayEnabled === false &&
    user?.role !== "owner"
  ) {
    return (
      <p className="rounded-xl border border-border bg-surface p-4 text-sm text-muted">
        Gameplay is temporarily unavailable.
      </p>
    );
  }

  return null;
}
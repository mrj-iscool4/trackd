import { Suspense } from "react";
import Link from "next/link";

import { getCurrentUser } from "@/lib/auth";
import UserProfile from "./UserProfile";
import NotificationBell from
  "@/components/notifications/NotificationBell";

async function AccountNavigation() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex items-center gap-3">
        <Link
          href="/auth/login"
          className="rounded-lg px-4 py-2.5 text-sm font-medium text-muted transition hover:bg-surface hover:text-foreground"
        >
          Sign in
        </Link>

        <Link
          href="/auth/register"
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-background transition hover:bg-primary-hover"
        >
          Register
        </Link>
      </div>
    );
  }

  return <UserProfile user={user} />;
}

export default function Navbar() {
  return (
    <header className="relative z-40 flex h-[76px] w-full items-center justify-between gap-4 px-5 sm:px-8">
      <div className="flex items-center gap-2">
        <span className="size-2 rounded-full bg-primary" />

        <span className="text-xs font-medium text-muted">
          Pre-release
        </span>
      </div>

      <Suspense
        fallback={
          <div className="h-10 w-36 animate-pulse rounded-lg bg-surface" />
        }
      >
        <AccountNavigation />
      </Suspense>
    </header>
  );
}
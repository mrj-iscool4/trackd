import { Suspense } from "react";
import Link from "next/link";

import { getCurrentUser } from "@/lib/auth";
import UserProfile from "./UserProfile";


async function AccountNavigation() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex items-center gap-1.5 sm:gap-3">
        <Link
          href="/auth/login"
          className="rounded-lg px-2.5 py-2 sm:px-4 text-sm font-medium text-muted transition hover:bg-surface hover:text-foreground"
        >
          Sign in
        </Link>

        <Link
          href="/auth/register"
          className="rounded-lg bg-primary px-3 py-2 sm:px-5 text-sm font-semibold text-background transition hover:bg-primary-hover"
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
    <header className="relative z-40 flex h-16 w-full items-center justify-between gap-2 border-b border-border px-4 sm:gap-4 sm:px-8">
      <div className="flex min-w-0 items-center gap-2">
        <span className="size-1.5 shrink-0 rounded-full bg-primary" />

        <span className="whitespace-nowrap text-xs font-medium text-muted">
          Pre-release
        </span>
      </div>

      <Suspense
        fallback={
          <div className="h-10 w-36 motion-safe:animate-pulse rounded-lg bg-surface" />
        }
      >
        <AccountNavigation />
      </Suspense>
    </header>
  );
}
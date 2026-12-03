import Link from "next/link";

import { UserRoundX, ArrowLeft } from "lucide-react";

export default function ProfileNotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <div className="flex size-20 items-center justify-center rounded-2xl border border-border bg-surface">
        <UserRoundX
          size={36}
          strokeWidth={1.5}
          className="text-muted"
        />
      </div>

      <h1 className="mt-6 text-2xl font-semibold tracking-tight">
        Player not found
      </h1>

      <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
        This player does not exist or has not completed
        their account setup.
      </p>

      <Link
        href="/"
        className="mt-7 flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-background transition hover:bg-primary-hover"
      >
        <ArrowLeft size={17} />
        Return home
      </Link>
    </div>
  );
}
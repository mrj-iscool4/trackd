import Link from "next/link";
import { Wrench, Bell } from "lucide-react";

export default function MaintenanceScreen({
  message,
}: {
  message: string;
}) {
  return (
    <main className="flex min-h-[65vh] items-center justify-center px-6 py-16">

      <section className="w-full max-w-lg text-center">

        <p className="text-3xl font-bold tracking-tight text-primary">
          trackd.
        </p>

        <div className="mx-auto mt-10 flex size-20 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10">
          <Wrench size={34} className="text-amber-400" />
        </div>

        <h1 className="mt-6 text-3xl font-bold">
          We’ll be back shortly.
        </h1>

        <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-muted">
          {message}
        </p>

        <Link
          href="/notifications"
          className="mt-8 inline-flex items-center gap-2 rounded-lg border border-border px-4 py-3 text-sm text-muted hover:text-foreground"
        >
          <Bell size={17} />
          Service announcements
        </Link>

      </section>

    </main>
  );
}

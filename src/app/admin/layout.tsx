import { Suspense, type ReactNode } from "react";

import { requireOwner } from "@/lib/admin/server";
import AdminNavigation from "@/components/admin/AdminNavigation";
import RoleBadge from "@/components/ui/RoleBadge";

async function AdminContent({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireOwner();

  return (
    <div className="mx-auto w-full max-w-7xl px-5 pb-12 pt-6 sm:px-8">

      <header className="mb-8 flex items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Administration
          </h1>

          <p className="mt-2 text-sm text-muted">
            Manage the Trackd platform.
          </p>
        </div>

        <RoleBadge
          role={user.role}
          variant="badge"
          size="md"
        />
      </header>

      <div className="grid gap-7 lg:grid-cols-[210px_minmax(0,1fr)]">

        <Suspense
          fallback={
            <div className="h-64 animate-pulse rounded-xl bg-surface" />
          }
        >
          <AdminNavigation />
        </Suspense>

        <div className="min-w-0">
          {children}
        </div>

      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl animate-pulse space-y-6 p-8">
          <div className="h-12 w-64 rounded-lg bg-surface" />

          <div className="h-96 rounded-xl bg-surface" />
        </div>
      }
    >
      <AdminContent>
        {children}
      </AdminContent>
    </Suspense>
  );
}
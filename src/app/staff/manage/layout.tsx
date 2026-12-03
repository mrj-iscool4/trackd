import { Suspense, type ReactNode } from "react";

import { requireStaff } from "@/lib/staff/server";

import StaffNavigation from "@/components/staff/StaffNavigation";

async function StaffLayoutContent({
  children,
}: {
  children: ReactNode;
}) {
  const { user, permissions } = await requireStaff();

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[220px_minmax(0,1fr)]">

      <div className="min-w-0 rounded-xl border border-border bg-surface p-3 lg:sticky lg:top-6 lg:self-start">
        <StaffNavigation
          permissions={permissions}
          role={user.role}
        />
      </div>

      <main className="min-w-0">
        {children}
      </main>

    </div>
  );
}

export default function StaffLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-96 animate-pulse rounded-xl bg-surface" />
      }
    >
      <StaffLayoutContent>
        {children}
      </StaffLayoutContent>
    </Suspense>
  );
}
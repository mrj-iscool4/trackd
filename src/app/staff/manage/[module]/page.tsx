import { Suspense } from "react";
import { notFound } from "next/navigation";

import { STAFF_MODULES } from "@/config/staff";

import { requirePermission } from "@/lib/staff/server";

import StaffModules from "@/components/staff/StaffModules";

interface Props {
  params: Promise<{
    module: string;
  }>;

  searchParams: Promise<{
    q?: string;
    role?: string;
    page?: string;
  }>;
}

export const metadata = {
  title: "Staff Management | Trackd",
  robots: {
    index: false,
    follow: false,
  },
};

async function ModuleContent({
  params,
  searchParams,
}: Props) {
  const { module } = await params;

  const config = STAFF_MODULES.find(
    (item) => item.id === module
  );

  if (!config) {
    notFound();
  }

  const { permissions } = await requirePermission(
    config.permission
  );

  const filters = await searchParams;

  const query =
    typeof filters.q === "string"
      ? filters.q.slice(0, 100)
      : "";

  const role =
    typeof filters.role === "string" &&
    [
      "member",
      "moderator",
      "developer",
      "administrator",
      "owner",
    ].includes(filters.role)
      ? filters.role
      : "";

  const rawPage = Number(filters.page ?? 1);

  const page =
    Number.isSafeInteger(rawPage) && rawPage > 0
      ? Math.min(rawPage, 10000)
      : 1;

  return (
    <div className="space-y-6">

      <header>
        <h1 className="text-2xl font-bold">
          {config.name}
        </h1>

        <p className="mt-1 text-sm text-muted">
          Trackd administration
        </p>
      </header>

      <StaffModules
        module={config.id}
        permissions={permissions}
        query={query}
        role={role}
        page={page}
      />

    </div>
  );
}

export default function StaffModulePage(props: Props) {
  return (
    <Suspense
      fallback={
        <div className="h-80 animate-pulse rounded-xl bg-surface" />
      }
    >
      <ModuleContent {...props} />
    </Suspense>
  );
}
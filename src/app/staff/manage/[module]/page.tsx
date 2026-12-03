import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { getStaffModule } from "@/config/staff";
import { requirePermission } from "@/lib/staff/server";

import StaffModules from "@/components/staff/StaffModules";

// ─────────────────────────────────────
// CONFIGURATION
// ─────────────────────────────────────

const MAX_PAGE = 10000;
const MAX_QUERY_LENGTH = 100;

const VALID_ROLES = new Set([
  "member",
  "moderator",
  "developer",
  "administrator",
  "owner",
]);

// ─────────────────────────────────────
// TYPES
// ─────────────────────────────────────

interface Props {
  params: Promise<{
    module: string;
  }>;

  searchParams: Promise<{
    q?: string | string[];
    role?: string | string[];
    page?: string | string[];
  }>;
}

// ─────────────────────────────────────
// METADATA
// ─────────────────────────────────────

export async function generateMetadata({
  params,
}: Props) {
  const { module } = await params;

  const config = getStaffModule(module);

  return {
    title: config
      ? `${config.name} | Trackd Administration`
      : "Staff Management | Trackd",

    robots: {
      index: false,
      follow: false,
    },
  };
}

// ─────────────────────────────────────
// FILTER VALIDATION
// ─────────────────────────────────────

function parseQuery(value: unknown): string {
  return typeof value === "string"
    ? value.trim().slice(0, MAX_QUERY_LENGTH)
    : "";
}

function parseRole(value: unknown): string {
  return (
    typeof value === "string" &&
    VALID_ROLES.has(value)
  )
    ? value
    : "";
}

function parsePage(value: unknown): number {
  if (
    typeof value !== "string" ||
    !/^[0-9]{1,5}$/.test(value)
  ) {
    return 1;
  }

  const page = Number(value);

  return Number.isSafeInteger(page) && page > 0
    ? Math.min(page, MAX_PAGE)
    : 1;
}

// ─────────────────────────────────────
// MODULE CONTENT
// ─────────────────────────────────────

async function ModuleContent({
  params,
  searchParams,
}: Props) {
  await connection();

  const { module } = await params;

  // Validate requested administration module.

  const config = getStaffModule(module);

  if (!config) {
    notFound();
  }

  // Enforce the module's required permission.

  const { permissions } = await requirePermission(
    config.permission
  );

  // Validate URL filters.

  const filters = await searchParams;

  const query = parseQuery(filters.q);
  const role = parseRole(filters.role);
  const page = parsePage(filters.page);

  // Render authorised administration module.

  return (
    <div className="min-w-0 space-y-6">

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

// ─────────────────────────────────────
// LOADING SKELETON
// ─────────────────────────────────────

function ModuleSkeleton() {
  return (
    <div
      className="animate-pulse space-y-6"
      aria-busy="true"
      aria-label="Loading administration module"
    >

      <div className="space-y-2">
        <div className="h-8 w-56 rounded-lg bg-surface" />
        <div className="h-4 w-36 rounded-md bg-surface" />
      </div>

      <div className="h-24 rounded-xl border border-border bg-surface" />

      <div className="space-y-3">
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className="h-20 rounded-xl border border-border bg-surface"
          />
        ))}
      </div>

    </div>
  );
}

// ─────────────────────────────────────
// PAGE EXPORT
// ─────────────────────────────────────

export default function StaffModulePage(
  props: Props
) {
  return (
    <Suspense fallback={<ModuleSkeleton />}>
      <ModuleContent {...props} />
    </Suspense>
  );
}
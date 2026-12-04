// ─────────────────────────────────────
// DELEGABLE STAFF PERMISSIONS
// ─────────────────────────────────────

export const STAFF_PERMISSIONS = [
  "dashboard.view",
  "players.view",
  "moderation.suspend",
  "moderation.ban",
  "moderation.revoke",
  "xp.manage",
  "titles.award",
  "verification.manage",
  "audit.view",
  "health.view",
] as const;

// ─────────────────────────────────────
// STAFF ROLES
// ─────────────────────────────────────

export const STAFF_ROLES = [
  "administrator",
  "developer",
  "moderator",
] as const;

// ─────────────────────────────────────
// STAFF MODULES
// ─────────────────────────────────────

export const STAFF_MODULES = [
  {
    id: "players",
    name: "Players",
    permission: "players.view",
  },
  {
    id: "moderation",
    name: "Moderation",
    permission: "players.view",
  },
  {
    id: "xp",
    name: "XP management",
    permission: "xp.manage",
  },
  {
    id: "titles",
    name: "Titles",
    permission: "titles.award",
  },
  {
    id: "verification",
    name: "Verification",
    permission: "verification.manage",
  },
  {
    id: "staff",
    name: "Staff permissions",
    permission: "staff.manage",
  },
  {
    id: "music",
    name: "Music catalogue",
    permission: "music.manage",
  },
  {
    id: "audit",
    name: "Audit logs",
    permission: "audit.view",
  },
  {
    id: "security",
    name: "Security events",
    permission: "audit.view",
  },
  {
    id: "settings",
    name: "Website settings",
    permission: "settings.manage",
  },
  {
    id: "health",
    name: "System health",
    permission: "health.view",
  },
] as const;

// ─────────────────────────────────────
// TYPES
// ─────────────────────────────────────

export type StaffModule =
  (typeof STAFF_MODULES)[number]["id"];

export type StaffPermission =
  (typeof STAFF_PERMISSIONS)[number];

export type StaffRole =
  (typeof STAFF_ROLES)[number];

// ─────────────────────────────────────
// PERMISSION UTILITIES
// ─────────────────────────────────────

export function hasPermission(
  permissions: string[],
  permission: string
): boolean {
  return (
    permissions.includes("*") ||
    permissions.includes(permission)
  );
}

export function hasAllPermissions(
  permissions: string[],
  required: readonly string[]
): boolean {
  return required.every((permission) =>
    hasPermission(permissions, permission)
  );
}

export function hasAnyPermission(
  permissions: string[],
  required: readonly string[]
): boolean {
  return required.some((permission) =>
    hasPermission(permissions, permission)
  );
}

// ─────────────────────────────────────
// MODULE UTILITIES
// ─────────────────────────────────────

export function isStaffModule(
  value: string
): value is StaffModule {
  return STAFF_MODULES.some(
    (module) => module.id === value
  );
}

export function getStaffModule(
  id: string
) {
  return STAFF_MODULES.find(
    (module) => module.id === id
  );
}

export function canAccessStaffModule(
  permissions: string[],
  id: string
): boolean {
  const staffModule = getStaffModule(id);

  if (!staffModule) {
    return false;
  }

  return hasPermission(
    permissions,
    staffModule.permission
  );
}

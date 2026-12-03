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

export const STAFF_ROLES = [
  "administrator",
  "developer",
  "moderator",
] as const;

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

export type StaffModule =
  (typeof STAFF_MODULES)[number]["id"];

export function hasPermission(
  permissions: string[],
  permission: string
): boolean {
  return (
    permissions.includes("*") ||
    permissions.includes(permission)
  );
}
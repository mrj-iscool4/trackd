import "server-only";

import {
  getGameplayAccess,
} from "@/lib/security/access";

export async function canManageProfile():
  Promise<boolean> {
  const access = await getGameplayAccess();

  if (access.allowed) {
    return true;
  }

  return (
    access.reason === "legal_requirements_required" ||
    access.reason === "gameplay_disabled"
  );
}
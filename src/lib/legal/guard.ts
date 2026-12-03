
import "server-only";

import { redirect } from "next/navigation";

import { getMyLegalStatus } from "@/lib/legal/status";

// =========================================
// REQUIRE LEGAL ELIGIBILITY
// =========================================

export async function requireLegalEligibility() {
  const status = await getMyLegalStatus();

  if (!status) {
    redirect("/account/eligibility");
  }

  if (
    status.enforcementEnabled &&
    !status.requirementsCompleted
  ) {
    redirect("/account/eligibility");
  }

  return status;
}

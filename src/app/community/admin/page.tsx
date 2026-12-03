import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { getCommunityAccess } from "@/lib/community/server";
import CommunityAdmin from "@/components/community/CommunityAdmin";

export const metadata: Metadata = {
  title: "Community staff | Trackd",
  robots: { index: false, follow: false },
};

export default async function CommunityAdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login");

  const access = await getCommunityAccess();
  if (!access.allowed) redirect("/community");
  if (access.role === "member") redirect("/community");

  return <CommunityAdmin />;
}

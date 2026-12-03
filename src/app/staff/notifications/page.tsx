import { Suspense } from "react";
import { redirect, notFound } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";

import {
  canManageNotifications,
  getAdminNotifications,
} from "@/lib/notifications/server";

import NotificationManagement from
  "@/components/admin/NotificationManagement";

export const metadata = {
  title: "Notification Management | Trackd",
  robots: {
    index: false,
    follow: false,
  },
};

interface PageProps {
  searchParams: Promise<{
    page?: string;
  }>;
}

async function StaffNotificationsContent({
  searchParams,
}: PageProps) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (!(await canManageNotifications())) {
    notFound();
  }

  const params = await searchParams;
  const rawPage = Number(params.page ?? 1);

  const page =
    Number.isSafeInteger(rawPage) && rawPage > 0
      ? Math.min(rawPage, 10000)
      : 1;

  const notifications = await getAdminNotifications(
    50,
    (page - 1) * 50
  );

  if (page > 1 && notifications.length === 0) {
    redirect(`/staff/notifications?page=${page - 1}`);
  }

  return (
    <NotificationManagement
      notifications={notifications}
      page={page}
    />
  );
}

export default function StaffNotificationsPage(
  props: PageProps
) {
  return (
    <Suspense
      fallback={
        <div className="h-96 animate-pulse rounded-xl bg-surface" />
      }
    >
      <StaffNotificationsContent {...props} />
    </Suspense>
  );
}
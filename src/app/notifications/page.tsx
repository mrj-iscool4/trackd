import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";

import {
  getNotifications,
  getNotificationPreferences,
} from "@/lib/notifications/server";

import NotificationCentre from
  "@/components/notifications/NotificationCentre";

import NotificationPreferences from
  "@/components/notifications/NotificationPreferences";

export const metadata = {
  title: "Notifications | Trackd",
  robots: {
    index: false,
    follow: false,
  },
};

interface PageProps {
  searchParams: Promise<{
    filter?: string;
    page?: string;
  }>;
}

async function NotificationsContent({
  searchParams,
}: PageProps) {

  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const params = await searchParams;

  const unreadOnly = params.filter === "unread";

  const rawPage = Number(params.page ?? 1);

  const page =
    Number.isSafeInteger(rawPage) && rawPage > 0
      ? Math.min(rawPage, 10000)
      : 1;

  const limit = 30;

  const [data, preferences] = await Promise.all([

    getNotifications(
      limit,
      (page - 1) * limit,
      unreadOnly
    ),

    getNotificationPreferences(),

  ]);

  const pages = Math.max(
    1,
    Math.ceil(data.totalCount / data.limit)
  );

  if (page > pages) {
    redirect(
      `/notifications?filter=${
        unreadOnly ? "unread" : "all"
      }&page=${pages}`
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">

      <NotificationCentre
        data={data}
        unreadOnly={unreadOnly}
      />

      <NotificationPreferences
        preferences={preferences}
      />

    </div>
  );
}

export default function NotificationsPage(
  props: PageProps
) {
  return (
    <Suspense
      fallback={
        <div className="h-96 animate-pulse rounded-xl bg-surface" />
      }
    >
      <NotificationsContent {...props} />
    </Suspense>
  );
}
import { Suspense } from "react";
import { requireOwner } from "@/lib/admin/server";
import AdvertisingDashboard from "@/components/admin/AdvertisingDashboard";

export const metadata = {
  title: "Advertising & Promotions | Trackd",
  robots: { index: false, follow: false },
};

async function Content() {
  await requireOwner();
  return <AdvertisingDashboard />;
}

export default function AdvertisingPage() {
  return <Suspense fallback={<div className="h-72 animate-pulse rounded-xl bg-surface" />}><Content /></Suspense>;
}

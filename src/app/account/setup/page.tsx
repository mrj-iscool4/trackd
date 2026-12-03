
import { Suspense } from "react";

import { connection } from "next/server";
import { redirect } from "next/navigation";

import AuthForm from "@/components/auth/AuthForm";

import { getCurrentUser } from "@/lib/auth";

import {
  requireLegalEligibility,
} from "@/lib/legal/guard";

// =========================================
// METADATA
// =========================================

export const metadata = {
  title: "Complete your profile | Trackd",

  robots: {
    index: false,
    follow: false,
  },
};

// =========================================
// SETUP CONTENT
// =========================================

async function SetupContent() {
  await connection();

  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  await requireLegalEligibility();

  if (user.setupCompleted) {
    redirect("/");
  }

  return <AuthForm mode="setup" />;
}

// =========================================
// PAGE
// =========================================

export default function SetupPage() {
  return (
    <section className="
      flex flex-1 items-center
      justify-center px-6 py-12
    ">
      <Suspense
        fallback={
          <div className="
            h-96 w-full max-w-[420px]
            animate-pulse rounded-xl
            bg-surface
          " />
        }
      >
        <SetupContent />
      </Suspense>
    </section>
  );
}

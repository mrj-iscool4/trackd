import { Suspense } from "react";
import { redirect } from "next/navigation";

import AuthForm from "@/components/auth/AuthForm";
import { getCurrentUser } from "@/lib/auth";

export const metadata = {
  title: "Complete your profile | Trackd",
};

async function SetupContent() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  if (user.setupCompleted) {
    redirect("/");
  }

  return <AuthForm mode="setup" />;
}

export default function SetupPage() {
  return (
    <section className="flex flex-1 items-center justify-center px-6 py-12">
      <Suspense
        fallback={
          <div className="h-96 w-full max-w-[420px] animate-pulse rounded-xl bg-surface" />
        }
      >
        <SetupContent />
      </Suspense>
    </section>
  );
}
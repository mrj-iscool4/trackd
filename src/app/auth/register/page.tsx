import { Suspense } from "react";
import { redirect } from "next/navigation";

import AuthForm from "@/components/auth/AuthForm";
import { getCurrentUser } from "@/lib/auth";

export const metadata = {
  title: "Create an account | Trackd",
  description: "Join the Trackd community.",
};

async function RegisterContent() {
  const user = await getCurrentUser();

  if (user) {
    redirect(
      user.setupCompleted ? "/" : "/account/setup"
    );
  }

  return <AuthForm mode="register" />;
}

export default function RegisterPage() {
  return (
    <section className="flex flex-1 items-center justify-center px-6 py-12">
      <Suspense
        fallback={
          <div className="h-[480px] w-full max-w-[420px] animate-pulse rounded-xl bg-surface" />
        }
      >
        <RegisterContent />
      </Suspense>
    </section>
  );
}
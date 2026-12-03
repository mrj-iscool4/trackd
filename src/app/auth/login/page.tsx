import { Suspense } from "react";
import { redirect } from "next/navigation";

import AuthForm from "@/components/auth/AuthForm";
import { getCurrentUser } from "@/lib/auth";

export const metadata = {
  title: "Sign in | Trackd",
  description: "Sign in to your Trackd account.",
};

interface LoginPageProps {
  searchParams: Promise<{
    error?: string;
  }>;
}

async function LoginContent({
  searchParams,
}: LoginPageProps) {
  const user = await getCurrentUser();

  if (user) {
    redirect(
      user.setupCompleted ? "/" : "/account/setup"
    );
  }

  const params = await searchParams;

  const errors: Record<string, string> = {
    invalid_link: "This confirmation link is invalid.",
    confirmation:
      "Your confirmation link is invalid or has expired.",
  };

  return (
    <AuthForm
      mode="login"
      initialError={
        params.error ? errors[params.error] : undefined
      }
    />
  );
}

export default function LoginPage(props: LoginPageProps) {
  return (
    <section className="flex flex-1 items-center justify-center px-6 py-12">
      <Suspense
        fallback={
          <div className="h-96 w-full max-w-[420px] animate-pulse rounded-xl bg-surface" />
        }
      >
        <LoginContent {...props} />
      </Suspense>
    </section>
  );
}

import { Suspense } from "react";

import { connection } from "next/server";

import { redirect } from "next/navigation";

import Link from "next/link";

import {
  CircleAlert,
  ArrowLeft,
} from "lucide-react";

import type { Metadata } from "next";

import EligibilityForm from "@/components/auth/EligibilityForm";

import { createClient } from "@/lib/supabase/server";

import { getMyLegalStatus } from "@/lib/legal/status";

// =========================================
// METADATA
// =========================================

export const metadata: Metadata = {
  title: "Account Requirements",

  description:
    "Complete your Trackd account eligibility and legal requirements.",

  robots: {
    index: false,
    follow: false,
  },
};

// =========================================
// PAGE CONTENT
// =========================================

async function EligibilityContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const status = await getMyLegalStatus();

  if (!status) {
    return (
      <div className="
        w-full max-w-[460px]
        rounded-xl border border-border
        bg-surface p-8 text-center
      ">

        <CircleAlert
          size={32}
          className="
            mx-auto text-amber-400
          "
        />

        <h1 className="
          mt-4 text-lg font-semibold
        ">
          Requirements unavailable
        </h1>

        <p className="
          mt-3 text-sm leading-relaxed
          text-muted
        ">
          We could not retrieve your account
          requirements. Please try again later
          or contact support.
        </p>

        <Link
          href="/"
          className="
            mt-5 inline-flex items-center
            gap-2 text-sm text-primary
          "
        >
          <ArrowLeft size={16} />

          Return home
        </Link>

        <Link
          href="/contact"
          className="
            mt-4 block text-xs
            text-muted hover:text-primary
          "
        >
          Contact support
        </Link>

      </div>
    );
  }

  if (status.requirementsCompleted) {
    const { data: profile, error } =
      await supabase
        .from("profiles")
        .select("setup_completed")
        .eq("id", user.id)
        .single();

    if (!error && profile) {
      redirect(
        profile.setup_completed
          ? "/"
          : "/account/setup"
      );
    }

    return (
      <div className="
        w-full max-w-[460px]
        rounded-xl border border-border
        bg-surface p-8 text-center
      ">
        <h1 className="font-semibold">
          Profile unavailable
        </h1>

        <p className="
          mt-3 text-sm text-muted
        ">
          Your legal requirements are complete,
          but your profile could not be loaded.
        </p>

        <Link
          href="/contact"
          className="
            mt-5 inline-block text-sm
            text-primary
          "
        >
          Contact support
        </Link>
      </div>
    );
  }

  return <EligibilityForm status={status} />;
}

// =========================================
// PAGE
// =========================================

export default function EligibilityPage() {
  return (
    <section className="
      flex flex-1 items-center
      justify-center px-6 py-12
    ">

      <Suspense
        fallback={
          <div className="
            h-[680px] w-full max-w-[460px]
            animate-pulse rounded-xl
            bg-surface
          " />
        }
      >
        <EligibilityContent />
      </Suspense>

    </section>
  );
}

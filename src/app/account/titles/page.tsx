import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Trophy } from "lucide-react";

import { getCurrentUser } from "@/lib/auth";
import { getPlayerTitles } from "@/lib/titles";

import PersonalTitleCollection from
  "@/components/profile/PersonalTitleCollection";

export const metadata = {
  title: "My titles | Trackd",
  description: "Manage your achievements and equipped title.",
};

async function TitlesContent() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  if (!user.setupCompleted) {
    redirect("/account/setup");
  }

  const collection = await getPlayerTitles();

  if (!collection) {
    throw new Error("Unable to load title collection.");
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-12 pt-6 sm:px-8">

      <header className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            My titles
          </h1>

          <p className="mt-2 text-sm text-muted">
            Earn exclusive titles and showcase your achievements.
          </p>
        </div>

        <div className="flex size-12 items-center justify-center rounded-xl border border-primary/20 bg-primary-muted">
          <Trophy
            size={24}
            className="text-primary"
          />
        </div>
      </header>

      <PersonalTitleCollection
        titles={collection.titles}
        equippedTitleId={collection.equippedTitleId}
      />

    </div>
  );
}

function TitlesSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl animate-pulse space-y-6 px-6 py-8">

      <div className="h-10 w-48 rounded-lg bg-surface" />

      <div className="h-36 rounded-xl bg-surface" />

      <div className="h-12 rounded-lg bg-surface" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="h-64 rounded-xl border border-border bg-surface"
          />
        ))}
      </div>

    </div>
  );
}

export default function TitlesPage() {
  return (
    <Suspense fallback={<TitlesSkeleton />}>
      <TitlesContent />
    </Suspense>
  );
}
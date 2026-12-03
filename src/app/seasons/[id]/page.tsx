import { Suspense } from "react";
import Link from "next/link";

import {
  notFound,
  redirect,
} from "next/navigation";

import { ArrowLeft } from "lucide-react";
import { z } from "zod";

import {
  getSeasonLeaderboard,
} from "@/lib/seasons/server";

import SeasonCard from
  "@/components/seasons/SeasonCard";

import SeasonRewards from
  "@/components/seasons/SeasonRewards";

import SeasonLeaderboard from
  "@/components/seasons/SeasonLeaderboard";

interface PageProps {
  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<{
    page?: string | string[];
  }>;
}

export const metadata = {
  title: "Season Leaderboard | Trackd",
};

async function SeasonContent({
  params,
  searchParams,
}: PageProps) {

  const { id } = await params;

  if (!z.uuid().safeParse(id).success) {
    notFound();
  }

  const query = await searchParams;

  const rawPage = Number(query.page ?? 1);

  const page =
    Number.isSafeInteger(rawPage) && rawPage > 0
      ? Math.min(rawPage, 10000)
      : 1;

  const data = await getSeasonLeaderboard(id, page);

  if (!data) {
    notFound();
  }

  const pages = Math.max(
    1,
    Math.ceil(data.totalPlayers / data.limit)
  );

  if (page > pages) {
    redirect(`/seasons/${id}?page=${pages}`);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-7">

      <Link
        href="/seasons"
        className="inline-flex items-center gap-2 text-sm text-muted hover:text-foreground"
      >
        <ArrowLeft size={16} />
        All seasons
      </Link>

      <SeasonCard season={data.season} />

      <SeasonRewards seasonNumber={data.season.number} />

      <SeasonLeaderboard data={data} />

    </div>
  );
}

export default function SeasonPage(props: PageProps) {

  return (
    <Suspense
      fallback={
        <div className="animate-pulse space-y-5">
          <div className="h-72 rounded-xl bg-surface" />
          <div className="h-40 rounded-xl bg-surface" />
          <div className="h-96 rounded-xl bg-surface" />
        </div>
      }
    >
      <SeasonContent {...props} />
    </Suspense>
  );
}
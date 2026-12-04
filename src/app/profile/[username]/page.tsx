import { Suspense } from "react";
import { notFound } from "next/navigation";

import type { Metadata } from "next";

import { getCurrentUser } from "@/lib/auth";
import { getProfileByUsername } from "@/lib/profile";

import { getProfileCosmetics } from "@/lib/cosmetics/server";
import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileStatistics from "@/components/profile/ProfileStatistics";
import DifficultyStatistics from "@/components/profile/DifficultyStatistics";
import ProfileTabs from "@/components/profile/ProfileTabs";
import TitleCollection from "@/components/profile/TitleCollection";
import PlayerSeasonHistory from "@/components/seasons/PlayerSeasonHistory";

interface ProfilePageProps {
  params: Promise<{
    username: string;
  }>;
}

export async function generateMetadata({
  params,
}: ProfilePageProps): Promise<Metadata> {
  const { username } = await params;

  return {
    title: `${username} | Trackd`,
    description: `View ${username}'s Trackd player profile.`,
  };
}

async function ProfileContent({
  params,
}: ProfilePageProps) {
  const { username } = await params;

  if (!/^[a-z0-9_]{3,32}$/i.test(username)) {
    notFound();
  }

  const [profile, currentUser] = await Promise.all([
    getProfileByUsername(username),
    getCurrentUser(),
  ]);

  if (!profile) {
    notFound();
  }

  const isOwner = currentUser?.id === profile.id;
  const cosmetics = await getProfileCosmetics(profile.id);

  return (
    <div className="space-y-8">
      <ProfileHeader
        profile={profile}
        isOwner={isOwner}
        cosmetics={cosmetics}
      />

      <ProfileTabs
        overview={
          <div className="space-y-8">
            <ProfileStatistics profile={profile} />

            <DifficultyStatistics profile={profile} />

            <Suspense fallback={<SeasonHistorySkeleton />}>
              <PlayerSeasonHistory
                username={profile.username}
              />
            </Suspense>
          </div>
        }
        statistics={
          <DifficultyStatistics profile={profile} />
        }
        titles={
          <TitleCollection profile={profile} />
        }
      />
    </div>
  );
}

function SeasonHistorySkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-5 w-48 rounded bg-surface" />

      <div className="grid grid-cols-3 gap-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="h-24 rounded-xl border border-border bg-surface"
          />
        ))}
      </div>

      <div className="h-40 rounded-xl border border-border bg-surface" />
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-96 rounded-xl border border-border bg-surface" />

      <div className="h-12 rounded-lg bg-surface" />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div
            key={index}
            className="h-28 rounded-xl border border-border bg-surface"
          />
        ))}
      </div>

      <div className="h-96 rounded-xl border border-border bg-surface" />
    </div>
  );
}

export default function ProfilePage(
  props: ProfilePageProps
) {
  return (
    <div className="mx-auto w-full max-w-5xl px-5 pb-12 pt-5 sm:px-8">
      <Suspense fallback={<ProfileSkeleton />}>
        <ProfileContent {...props} />
      </Suspense>
    </div>
  );
}
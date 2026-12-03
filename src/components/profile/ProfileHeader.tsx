import Link from "next/link";
import { CalendarDays, Pencil } from "lucide-react";

import Avatar from "@/components/ui/Avatar";
import RoleBadge from "@/components/ui/RoleBadge";
import TitleBadge from "@/components/ui/TitleBadge";
import LevelProgress from "@/components/ui/LevelProgress";

import type { PlayerProfile } from "@/lib/profile";
import type { AccountRole } from "@/types/user";

interface ProfileHeaderProps {
  profile: PlayerProfile;
  isOwner?: boolean;
}

export default function ProfileHeader({
  profile,
  isOwner = false,
}: ProfileHeaderProps) {
  const joinedDate = new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(profile.createdAt));

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface">

      {/* Profile banner */}
      <div className="relative h-32 overflow-hidden bg-[#203024] sm:h-44">
        {profile.banner ? (
          <img
            src={profile.banner}
            alt={`${profile.displayName}'s profile banner`}
            className="size-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center gap-1 overflow-hidden opacity-30">
            {Array.from({ length: 100 }, (_, index) => (
              <div
                key={index}
                className="w-1 shrink-0 rounded-full bg-primary"
                style={{
                  height: `${
                    12 +
                    Math.abs(
                      Math.sin(index * 0.45) *
                      Math.cos(index * 0.12)
                    ) * 80
                  }%`,
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Profile details */}
      <div className="px-5 pb-6 sm:px-8">

        <div className="flex items-end justify-between gap-4">
          <Avatar
            src={profile.avatar}
            name={profile.displayName}
            verified={profile.verified}
            size="xl"
            className="-mt-12 rounded-full ring-4 ring-surface"
          />

          {isOwner && (
            <Link
              href="/account/settings"
              className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium transition hover:bg-surface-hover"
            >
              <Pencil size={15} />
              Edit profile
            </Link>
          )}
        </div>

        <div className="mt-4">
          <h1 className="break-words text-2xl font-bold tracking-tight sm:text-3xl">
            {profile.displayName}
          </h1>

          <p className="mt-1 text-sm text-muted">
            @{profile.username}
          </p>
        </div>

        {/* Roles and titles */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <RoleBadge
            role={profile.role as AccountRole}
            variant="badge"
            size="md"
          />

          {profile.title && (
            <TitleBadge
              title={profile.title}
              variant="badge"
              size="md"
            />
          )}
        </div>

        {/* Biography */}
        {profile.bio && (
          <p className="mt-5 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted">
            {profile.bio}
          </p>
        )}

        {/* Join date */}
        <div className="mt-5 flex items-center gap-2 text-xs text-muted">
          <CalendarDays size={15} />
          Joined {joinedDate}
        </div>

        {/* Progression */}
        <div className="mt-6 border-t border-border pt-5">
          <LevelProgress xp={profile.xp} />
        </div>

      </div>
    </section>
  );
}
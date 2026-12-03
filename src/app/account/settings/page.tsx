import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";

import {
  UserRound,
  Settings,
  ShieldCheck,
  Bell,
  LockKeyhole,
  ArrowUpRight,
  Award,
} from "lucide-react";

import { getCurrentUser } from "@/lib/auth";
import { getProfileByUsername } from "@/lib/profile";

import AvatarUpload from "@/components/profile/AvatarUpload";
import EditProfileForm from "@/components/profile/EditProfileForm";

export const metadata = {
  title: "Account settings | Trackd",
};

const SETTINGS_NAVIGATION = [
{
  name: "Profile",
  icon: UserRound,
  enabled: true,
  href: "/account/settings",
},
  {
    name: "Account",
    icon: Settings,
    enabled: false,
  },
  {
    name: "Security",
    icon: ShieldCheck,
    enabled: false,
  },
  {
    name: "Notifications",
    icon: Bell,
    enabled: false,
  },
  {
    name: "Privacy",
    icon: LockKeyhole,
    enabled: false,
  },
{
  name: "Titles",
  icon: Award,
  enabled: true,
  href: "/account/titles",
},
];

async function SettingsContent() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  if (!user.setupCompleted) {
    redirect("/account/setup");
  }

  const profile = await getProfileByUsername(
    user.username
  );

  if (!profile || profile.id !== user.id) {
    throw new Error("Unable to retrieve your profile.");
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-12 pt-6 sm:px-8">

      {/* Page heading */}
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Settings
          </h1>

          <p className="mt-2 text-sm text-muted">
            Manage your Trackd account and preferences.
          </p>
        </div>

        <Link
          href={`/profile/${user.username}`}
          className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium transition hover:bg-surface"
        >
          View profile
          <ArrowUpRight size={16} />
        </Link>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-[200px_minmax(0,1fr)]">

        {/* Settings navigation */}
        <aside>
          <nav
            aria-label="Account settings"
            className="flex gap-2 overflow-x-auto md:flex-col"
          >
            {SETTINGS_NAVIGATION.map((item) => {
              const Icon = item.icon;

              return item.enabled ? (
                <Link
                  key={item.name}
href={item.href ?? "/account/settings"}
aria-current={
  item.name === "Profile" ? "page" : undefined
}
                  className={`
  flex shrink-0 items-center gap-3 rounded-lg
  px-4 py-3 text-sm font-medium transition-colors
  ${
    item.name === "Profile"
      ? "bg-primary-muted text-primary"
      : "text-muted hover:bg-surface hover:text-foreground"
  }
`}
                >
                  <Icon size={17} />
                  {item.name}
                </Link>
              ) : (
                <button
                  key={item.name}
                  type="button"
                  disabled
                  title="Coming soon"
                  className="flex shrink-0 items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium text-muted opacity-40"
                >
                  <Icon size={17} />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Settings content */}
        <div className="min-w-0 space-y-6">
          <AvatarUpload
            avatar={profile.avatar}
            displayName={profile.displayName}
            verified={profile.verified}
          />

          <EditProfileForm
            key={profile.id}
            username={profile.username}
            displayName={profile.displayName}
            bio={profile.bio}
          />
        </div>
      </div>
    </div>
  );
}

function SettingsSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl animate-pulse space-y-6 px-6 py-8">
      <div className="h-9 w-40 rounded-lg bg-surface" />

      <div className="grid gap-6 md:grid-cols-[200px_minmax(0,1fr)]">
        <div className="h-72 rounded-xl bg-surface" />

        <div className="space-y-6">
          <div className="h-56 rounded-xl bg-surface" />
          <div className="h-96 rounded-xl bg-surface" />
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<SettingsSkeleton />}>
      <SettingsContent />
    </Suspense>
  );
}
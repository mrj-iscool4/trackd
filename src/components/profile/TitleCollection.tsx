import { Award, CalendarDays } from "lucide-react";

import TitleBadge from "@/components/ui/TitleBadge";
import type { PlayerProfile } from "@/lib/profile";

interface TitleCollectionProps {
  profile: PlayerProfile;
}

export default function TitleCollection({
  profile,
}: TitleCollectionProps) {
  const titles = profile.unlockedTitles;

  return (
    <section>
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Unlocked titles
          </h2>

          <p className="mt-1 text-sm text-muted">
            Titles earned through achievements.
          </p>
        </div>

        <span className="rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted">
          {titles.length} unlocked
        </span>
      </div>

      {titles.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-surface/40 px-6 py-14 text-center">
          <div className="flex size-14 items-center justify-center rounded-xl bg-surface-hover">
            <Award size={28} className="text-muted" />
          </div>

          <h3 className="mt-4 font-semibold">
            No titles unlocked yet
          </h3>

          <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
            Complete daily challenges and achievements
            to unlock exclusive profile titles.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {titles.map((title) => {
            const equipped =
              profile.title?.id === title.id;

            const unlockedDate =
              new Intl.DateTimeFormat("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
                timeZone: "UTC",
              }).format(new Date(title.unlockedAt));

            return (
              <article
                key={title.id}
                className="rounded-xl border border-border bg-surface p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <TitleBadge
                    title={title}
                    size="md"
                  />

                  {equipped && (
                    <span className="rounded-md bg-primary-muted px-2 py-1 text-[10px] font-semibold text-primary">
                      Equipped
                    </span>
                  )}
                </div>

                <p
                  className="mt-3 text-xs font-medium capitalize"
                  style={{ color: title.color }}
                >
                  {title.rarity}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {title.description}
                </p>

                <div className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-xs text-subtle">
                  <CalendarDays size={14} />
                  Unlocked {unlockedDate}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
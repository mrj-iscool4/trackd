"use client";

import {
  useMemo,
  useState,
  useTransition,
} from "react";

import { useRouter } from "next/navigation";

import {
  Award,
  Lock,
  Search,
  CircleCheck,
  CircleAlert,
  LoaderCircle,
  Trophy,
  Check,
  X,
} from "lucide-react";

import TitleBadge from "@/components/ui/TitleBadge";

import { setEquippedTitle } from "@/app/account/titles/actions";

import type { PlayerTitle } from "@/lib/titles";

interface PersonalTitleCollectionProps {
  titles: PlayerTitle[];
  equippedTitleId: string | null;
}

type Filter = "all" | "unlocked" | "locked";

const RARITY_ORDER: Record<string, number> = {
  common: 0,
  uncommon: 1,
  rare: 2,
  epic: 3,
  legendary: 4,
  mythic: 5,
};

const FILTERS = [
  { id: "all", label: "All titles" },
  { id: "unlocked", label: "Unlocked" },
  { id: "locked", label: "Locked" },
] as const;

const RARITIES = [
  "common",
  "uncommon",
  "rare",
  "epic",
  "legendary",
  "mythic",
];

export default function PersonalTitleCollection({
  titles,
  equippedTitleId,
}: PersonalTitleCollectionProps) {
  const router = useRouter();

  const [filter, setFilter] = useState<Filter>("all");
  const [rarity, setRarity] = useState("all");
  const [search, setSearch] = useState("");

  const [equipped, setEquipped] =
    useState(equippedTitleId);

  const [pendingTitle, setPendingTitle] =
    useState<string | null>(null);

  const [pending, startTransition] = useTransition();

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const unlockedCount = titles.filter(
    (title) => title.unlocked
  ).length;

  const completion = titles.length
    ? Math.round((unlockedCount / titles.length) * 100)
    : 0;

  const equippedTitle = titles.find(
    (title) => title.id === equipped
  );

  const filteredTitles = useMemo(() => {
    const query = search.trim().toLowerCase();

    return titles
      .filter((title) => {
        if (filter === "unlocked" && !title.unlocked) {
          return false;
        }

        if (filter === "locked" && title.unlocked) {
          return false;
        }

        if (
          rarity !== "all" &&
          title.rarity.toLowerCase() !== rarity
        ) {
          return false;
        }

        return (
          !query ||
          title.name.toLowerCase().includes(query) ||
          title.description.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        if (a.id === equipped) return -1;
        if (b.id === equipped) return 1;

        if (a.unlocked !== b.unlocked) {
          return Number(b.unlocked) - Number(a.unlocked);
        }

        return (
          (RARITY_ORDER[a.rarity.toLowerCase()] ?? 99) -
          (RARITY_ORDER[b.rarity.toLowerCase()] ?? 99)
        );
      });
  }, [titles, filter, rarity, search, equipped]);

  function handleEquip(title: PlayerTitle) {
    if (pending || !title.unlocked) return;

    const nextTitleId =
      equipped === title.id ? null : title.id;

    setError("");
    setSuccess("");
    setPendingTitle(title.id);

    startTransition(async () => {
      try {
        const result = await setEquippedTitle(
          nextTitleId
        );

        if (result.error) {
          setError(result.error);
          return;
        }

        setEquipped(nextTitleId);
        setSuccess(result.success ?? "");

        router.refresh();
      } catch {
        setError("Something went wrong. Please try again.");
      } finally {
        setPendingTitle(null);
      }
    });
  }

  return (
    <div className="space-y-7">

      {/* Collection overview */}

      <section className="rounded-xl border border-border bg-surface p-6">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">

          <div>
            <p className="text-xs font-medium text-muted">
              Unlocked titles
            </p>

            <p className="mt-2 text-2xl font-semibold tabular-nums">
              <span className="text-primary">
                {unlockedCount}
              </span>

              <span className="text-muted">
                {" / "}{titles.length}
              </span>
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-muted">
              Collection completion
            </p>

            <p className="mt-2 text-2xl font-semibold tabular-nums">
              {completion}%
            </p>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <p className="text-xs font-medium text-muted">
              Equipped title
            </p>

            <div className="mt-3">
              {equippedTitle ? (
                <TitleBadge
                  title={equippedTitle}
                  variant="badge"
                  size="md"
                />
              ) : (
                <span className="text-sm text-subtle">
                  No title equipped
                </span>
              )}
            </div>
          </div>
        </div>

        <div
          role="progressbar"
          aria-label="Collection completion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={completion}
          className="mt-6 h-2 overflow-hidden rounded-full bg-border"
        >
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${completion}%` }}
          />
        </div>
      </section>

      {/* Filters */}

      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">

          <div className="flex gap-1 rounded-lg border border-border bg-surface p-1">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                aria-pressed={filter === item.id}
                className={`
                  rounded-md px-3 py-2 text-xs
                  font-medium transition-colors
                  ${
                    filter === item.id
                      ? "bg-primary-muted text-primary"
                      : "text-muted hover:text-foreground"
                  }
                `}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="relative min-w-40 flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />

            <input
              type="search"
              aria-label="Search titles"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search titles..."
              className="w-full rounded-lg border border-border bg-surface py-2.5 pl-9 pr-4 text-sm outline-none transition focus:border-primary"
            />
          </div>

          <select
            aria-label="Filter by rarity"
            value={rarity}
            onChange={(event) =>
              setRarity(event.target.value)
            }
            className="rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-muted outline-none focus:border-primary"
          >
            <option value="all">All rarities</option>

            {RARITIES.map((item) => (
              <option key={item} value={item}>
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <p className="text-xs text-muted">
          Showing {filteredTitles.length} of {titles.length} titles
        </p>
      </section>

      {/* Feedback messages */}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-lg border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-400"
        >
          <CircleAlert size={18} />

          <span className="flex-1">{error}</span>

          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setError("")}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm text-primary"
        >
          <CircleCheck size={18} />

          <span className="flex-1">{success}</span>

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setSuccess("")}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Title cards */}

      {filteredTitles.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border px-6 py-16 text-center">
          <Award
            size={36}
            strokeWidth={1.5}
            className="text-muted"
          />

          <h2 className="mt-4 font-semibold">
            No titles found
          </h2>

          <p className="mt-2 text-sm text-muted">
            Try adjusting your search or filters.
          </p>

          <button
            type="button"
            onClick={() => {
              setFilter("all");
              setRarity("all");
              setSearch("");
            }}
            className="mt-5 text-sm font-medium text-primary hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

          {filteredTitles.map((title) => {
            const isEquipped = equipped === title.id;

            const isLoading =
              pending && pendingTitle === title.id;

            const progress = Math.min(
              100,
              Math.max(
                0,
                (
                  title.progress /
                  title.requirementValue
                ) * 100
              )
            );

            return (
              <article
                key={title.id}
                className={`
                  flex flex-col rounded-xl border
                  bg-surface p-5 transition-colors
                  ${
                    isEquipped
                      ? "border-primary/60"
                      : "border-border"
                  }
                `}
              >

                {/* Title status */}

                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-xs font-semibold capitalize"
                    style={{ color: title.color }}
                  >
                    {title.rarity}
                  </span>

                  {isEquipped ? (
                    <span className="flex items-center gap-1 text-xs font-medium text-primary">
                      <Check size={13} />
                      Equipped
                    </span>
                  ) : title.unlocked ? (
                    <CircleCheck
                      size={17}
                      className="text-primary"
                      aria-label="Unlocked"
                    />
                  ) : (
                    <Lock
                      size={17}
                      className="text-subtle"
                      aria-label="Locked"
                    />
                  )}
                </div>

                {/* Title identity */}

                <div className="mt-5">
                  <TitleBadge
                    title={title}
                    size="lg"
                  />
                </div>

                <p className="mb-6 mt-3 min-h-10 text-sm leading-relaxed text-muted">
                  {title.description}
                </p>

                {/* Achievement progress */}

                <div className="mt-auto">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs text-muted">
                      {title.requirementType === "manual"
                        ? "Special award"
                        : "Achievement progress"}
                    </span>

                    <span className="text-xs font-medium tabular-nums text-muted">
                      {title.unlocked
                        ? "Completed"
                        : `${title.progress}/${title.requirementValue}`}
                    </span>
                  </div>

                  <div
                    role="progressbar"
                    aria-label={`${title.name} unlock progress`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                    className="h-1.5 overflow-hidden rounded-full bg-border"
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${progress}%`,
                        backgroundColor: title.color,
                      }}
                    />
                  </div>

                  {/* Equip action */}

                  <button
                    type="button"
                    disabled={!title.unlocked || pending}
                    onClick={() => handleEquip(title)}
                    className={`
                      mt-5 flex w-full items-center
                      justify-center gap-2 rounded-lg
                      px-4 py-2.5 text-sm font-medium
                      transition-colors
                      ${
                        !title.unlocked
                          ? "cursor-not-allowed border border-border text-subtle"
                          : isEquipped
                            ? "border border-border text-muted hover:bg-surface-hover hover:text-foreground"
                            : "bg-primary font-semibold text-background hover:bg-primary-hover"
                      }
                      ${pending ? "opacity-60" : ""}
                    `}
                  >
                    {isLoading ? (
                      <>
                        <LoaderCircle
                          size={15}
                          className="animate-spin"
                        />
                        Updating...
                      </>
                    ) : !title.unlocked ? (
                      <>
                        <Lock size={14} />
                        Locked
                      </>
                    ) : isEquipped ? (
                      "Unequip title"
                    ) : (
                      <>
                        <Trophy size={15} />
                        Equip title
                      </>
                    )}
                  </button>
                </div>

              </article>
            );
          })}

        </div>
      )}

    </div>
  );
}
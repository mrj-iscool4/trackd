"use client";

import { useState, type ReactNode } from "react";

import {
  LayoutGrid,
  ChartNoAxesColumn,
  Award,
} from "lucide-react";

type Tab = "overview" | "statistics" | "titles";

interface ProfileTabsProps {
  overview: ReactNode;
  statistics: ReactNode;
  titles: ReactNode;
}

const TABS = [
  {
    id: "overview",
    label: "Overview",
    icon: LayoutGrid,
  },
  {
    id: "statistics",
    label: "Statistics",
    icon: ChartNoAxesColumn,
  },
  {
    id: "titles",
    label: "Titles",
    icon: Award,
  },
] as const;

export default function ProfileTabs({
  overview,
  statistics,
  titles,
}: ProfileTabsProps) {
  const [activeTab, setActiveTab] =
    useState<Tab>("overview");

  const content = {
    overview,
    statistics,
    titles,
  };

  return (
    <section>
      <nav
        aria-label="Profile sections"
        className="flex items-center gap-5 overflow-x-auto border-b border-border sm:gap-8"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-pressed={active}
              className={`
                relative flex shrink-0 items-center gap-2
                px-1 py-4 text-sm font-medium
                transition-colors
                ${
                  active
                    ? "text-primary"
                    : "text-muted hover:text-foreground"
                }
              `}
            >
              <Icon size={17} />

              {tab.label}

              {active && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-t-full bg-primary" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="mt-7">
        {content[activeTab]}
      </div>
    </section>
  );
}
import {
  Megaphone,
  Info,
  Wrench,
  TriangleAlert,
  RefreshCw,
  CalendarDays,
  Trophy,
  Crown,
  Music,
  Zap,
} from "lucide-react";

import type {
  NotificationCategory,
} from "@/types/notification";

const ICONS = {
  announcement: {
    icon: Megaphone,
    color: "text-primary",
  },
  information: {
    icon: Info,
    color: "text-blue-400",
  },
  maintenance: {
    icon: Wrench,
    color: "text-amber-400",
  },
  warning: {
    icon: TriangleAlert,
    color: "text-red-400",
  },
  update: {
    icon: RefreshCw,
    color: "text-primary",
  },
  event: {
    icon: CalendarDays,
    color: "text-blue-400",
  },
  achievement: {
    icon: Trophy,
    color: "text-purple-400",
  },
  season: {
    icon: Crown,
    color: "text-yellow-400",
  },
  daily: {
    icon: Music,
    color: "text-primary",
  },
  progression: {
    icon: Zap,
    color: "text-primary",
  },
};

export default function NotificationIcon({
  category,
}: {
  category: NotificationCategory;
}) {
  const config = ICONS[category] ?? ICONS.information;

  const Icon = config.icon;

  return (
    <div
      className={`flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-background ${config.color}`}
    >
      <Icon size={20} />
    </div>
  );
}
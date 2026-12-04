import {
  Award,
  Gift,
  Crown,
  Music,
  Target,
  Star,
  Gem,
  Flame,
  Trophy,
  Zap,
  Medal,
  Headphones,
  type LucideIcon,
} from "lucide-react";

const TITLE_ICONS: Record<string, LucideIcon> = {
  award: Award,
  gift: Gift,
  crown: Crown,
  music: Music,
  target: Target,
  star: Star,
  gem: Gem,
  flame: Flame,
  trophy: Trophy,
  zap: Zap,
  medal: Medal,
  headphones: Headphones,
};

interface TitleBadgeProps {
  title: {
    name: string;
    color: string;
    rarity: string;
    icon?: string | null;
  };
  size?: "sm" | "md" | "lg";
  variant?: "text" | "badge";
  className?: string;
}

const SIZES = {
  sm: { text: "text-xs", icon: 13 },
  md: { text: "text-sm", icon: 16 },
  lg: { text: "text-base", icon: 20 },
};

export default function TitleBadge({
  title,
  size = "sm",
  variant = "text",
  className = "",
}: TitleBadgeProps) {
  const Icon = TITLE_ICONS[title.icon ?? "award"] ?? Award;
  const config = SIZES[size];

  const color = /^#[0-9a-fA-F]{6}$/.test(title.color)
    ? title.color
    : "#929D91";

  return (
    <span
      title={`${title.name} — ${title.rarity}`}
      className={`
        inline-flex items-center gap-1.5
        font-medium whitespace-nowrap
        ${config.text}
        ${
          variant === "badge"
            ? "rounded-md border px-2.5 py-1"
            : ""
        }
        ${className}
      `}
      style={{
        color,
        backgroundColor:
          variant === "badge" ? `${color}12` : undefined,
        borderColor:
          variant === "badge" ? `${color}25` : undefined,
      }}
    >
      <Icon
        size={config.icon}
        strokeWidth={2}
        aria-hidden="true"
      />

      {title.name}
    </span>
  );
}
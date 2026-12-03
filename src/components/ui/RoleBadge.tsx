import { getRole } from "@/config/roles";
import type { AccountRole } from "@/types/user";

interface RoleBadgeProps {
  role: AccountRole;
  size?: "sm" | "md" | "lg";
  variant?: "text" | "badge" | "icon";
  className?: string;
}

const sizes = {
  sm: {
    text: "text-xs",
    icon: 12,
  },
  md: {
    text: "text-sm",
    icon: 15,
  },
  lg: {
    text: "text-base",
    icon: 18,
  },
};

export default function RoleBadge({
  role,
  size = "sm",
  variant = "text",
  className = "",
}: RoleBadgeProps) {
  const config = getRole(role);
  const Icon = config.icon;
  const styling = sizes[size];

  return (
    <span
      title={config.name}
      className={`
        inline-flex items-center gap-1.5
        font-medium whitespace-nowrap
        ${styling.text}
        ${
          variant === "badge"
            ? "rounded-md border px-2 py-1"
            : ""
        }
        ${className}
      `}
      style={{
        color: config.color,
        backgroundColor:
          variant === "badge"
            ? `${config.color}12`
            : undefined,
        borderColor:
          variant === "badge"
            ? `${config.color}25`
            : undefined,
      }}
    >
      <Icon
        size={styling.icon}
        strokeWidth={2}
        aria-hidden="true"
      />

      <span className={variant === "icon" ? "sr-only" : ""}>
        {config.name}
      </span>
    </span>
  );
}
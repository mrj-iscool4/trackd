import {
  Crown,
  ShieldCheck,
  CodeXml,
  Shield,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import type { AccountRole } from "@/types/user";

interface RoleConfig {
  name: string;
  color: string;
  icon: LucideIcon;
  priority: number;
}

export const ROLES: Record<AccountRole, RoleConfig> = {
  owner: {
    name: "Owner",
    color: "#EF4444",
    icon: Crown,
    priority: 100,
  },

  administrator: {
    name: "Administrator",
    color: "#F97316",
    icon: ShieldCheck,
    priority: 80,
  },

  developer: {
    name: "Developer",
    color: "#A855F7",
    icon: CodeXml,
    priority: 60,
  },

  moderator: {
    name: "Moderator",
    color: "#3B82F6",
    icon: Shield,
    priority: 40,
  },

  member: {
    name: "Member",
    color: "#929D91",
    icon: UserRound,
    priority: 0,
  },
};

export function getRole(role: AccountRole) {
  return ROLES[role] ?? ROLES.member;
}
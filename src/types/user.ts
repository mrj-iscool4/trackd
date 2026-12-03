export type AccountRole =
  | "member"
  | "moderator"
  | "developer"
  | "administrator"
  | "owner";

export interface User {
  id: string;
  username: string;
  displayName: string;
  avatar: string | null;

  role: AccountRole;
  verified: boolean;

title: {
  id: string;
  name: string;
  color: string;
  rarity: string;
  icon: string | null;
} | null;

  xp: number;
  setupCompleted: boolean;
}
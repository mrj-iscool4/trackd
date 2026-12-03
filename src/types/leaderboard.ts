import type {
  DifficultyId,
} from "@/config/difficulties";

export type LeaderboardCategory =
  | "global"
  | "daily"
  | "weekly"
  | "monthly"
  | "difficulty"
  | "streaks"
  | "accuracy";

export interface LeaderboardTitle {
  name: string;
  color: string;
  rarity: string;
}

export interface LeaderboardPlayer {
  rank: number;
  userId: string;

  username: string;
  displayName: string;
  avatar: string | null;
  verified: boolean;

  score: number;

  totalXP: number;
  periodXP: number;

  gamesPlayed: number;
  gamesWon: number;
  gamesLost: number;

  firstAttemptWins: number;
  difficultyWins: number;

  winRate: number;
  currentStreak: number;
  longestStreak: number;

  title: LeaderboardTitle | null;
}

export interface PersonalLeaderboardPosition {
  rank: number;
  userId: string;

  username: string;
  displayName: string;
  avatar: string | null;

  score: number;
  totalXP: number;
  periodXP: number;
  winRate: number;
}

export interface LeaderboardData {
  category: LeaderboardCategory;
  difficulty: DifficultyId | null;

  periodStart: string | null;
  periodEnd: string | null;
  resetAt: string | null;

  totalPlayers: number;
  limit: number;
  offset: number;

  players: LeaderboardPlayer[];

  currentPlayer:
    | PersonalLeaderboardPosition
    | null;
}
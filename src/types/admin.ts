import type { DifficultyId } from "@/config/difficulties";
import type { MusicTrack } from "@/lib/music/types";

export interface AdminOverview {
  players: number;
  tracks: number;
  todayChallenges: number;
  publishedChallenges: number;
}

export interface ScheduledChallenge {
  id: string;
  date: string;

  difficulty: DifficultyId;
  published: boolean;

  xpReward: number;
  players: number;

  track: MusicTrack;
}

export interface AdminActionResponse {
  success: boolean;
  error?: string;
  message?: string;
}
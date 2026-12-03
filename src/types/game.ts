import type {
  DifficultyId,
} from "@/config/difficulties";

import type {
  MusicTrack,
} from "@/lib/music/types";

export type GameStatus =
  | "in_progress"
  | "won"
  | "lost"
  | "expired";

export type AttemptResult =
  | "correct"
  | "incorrect"
  | "skipped";

export interface GameAttempt {
  id: string;
  attemptNumber: number;

  guessedTrack: {
    provider: string;
    providerId: string;
    title: string;
    artist: string;
    artwork: string | null;
  } | null;

  result: AttemptResult;
  audioDuration: number;

  createdAt: string;
}

export interface DailyChallenge {
  id: string;

  date: string;
  difficulty: DifficultyId;

  maxAttempts: number;
  audioDurations: number[];

  xpReward: number;
}

export interface GameSession {
  id: string;

  challenge: DailyChallenge;

  status: GameStatus;

  attemptsUsed: number;
  attemptsRemaining: number;

  attempts: GameAttempt[];

  currentAudioDuration: number;
  potentialXP: number;
  xpEarned: number;

  startedAt: string;
  completedAt: string | null;

  revealedTrack: MusicTrack | null;
}

export interface ChallengeOverview {
  difficulty: DifficultyId;

  available: boolean;
  challengeId: string | null;

  sessionId: string | null;
  status: GameStatus | "not_started" | "unavailable";

  attemptsUsed: number;
  maxAttempts: number;

  xpReward: number;
  xpEarned: number;
}

export interface DailyOverview {
  date: string;

  challenges: ChallengeOverview[];

  completed: number;
  won: number;
  lost: number;

  totalXP: number;

  completionBonusEarned: boolean;
  perfectBonusEarned: boolean;

  resetsAt: string;
}

export interface GuessResponse {
  success: boolean;
  error?: string;

  result?: AttemptResult;
  session?: GameSession;

  newlyUnlockedTitles?: string[];

  rewards?: {
    challengeXP: number;
    completionBonus: number;
    perfectBonus: number;
    totalAwarded: number;
    newlyUnlockedTitles: string[];
  } | null;
}
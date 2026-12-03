import type {
  DifficultyId,
} from "@/config/difficulties";

export interface SchedulerChallenge {
  id: string;
  date: string;

  difficulty: DifficultyId;
  published: boolean;

  source: "manual" | "automatic";

  track: {
    title: string;
    artist: string;
    artwork: string | null;
    explicit: boolean;
  };
}

export interface SchedulerRun {
  id: string;

  status:
    | "running"
    | "completed"
    | "partial"
    | "failed";

  created: number;
  skipped: number;

  error: string | null;

  startedAt: string;
  completedAt: string | null;
}

export interface SchedulerOverview {
  today: string;

  scheduled: number;
  published: number;
  drafts: number;
  missing: number;

  schedule: SchedulerChallenge[];
  runs: SchedulerRun[];
}

export interface SchedulerActionResponse {
  success: boolean;
  message?: string;
  error?: string;
}
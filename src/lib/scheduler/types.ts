import type {
  DifficultyId,
} from "@/config/difficulties";

export interface ScheduledSlot {
  date: string;
  difficulty: DifficultyId;

  trackId: string;
  artistId: string;

  title: string;
  artist: string;
}

export interface RecentSong {
  date: string;
  trackId: string;
  title: string;
  artist: string;
}

export interface SchedulerContext {
  today: string;

  schedule: ScheduledSlot[];

  recentSongs: RecentSong[];
}

export interface SchedulerResult {
  success: boolean;

  runId: string;

  status:
    | "completed"
    | "partial"
    | "failed";

  created: number;
  skipped: number;
  remaining: number;

  errors: string[];

  durationMs: number;
}
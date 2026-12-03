import {
  SignalLow,
  SignalMedium,
  SignalHigh,
  Signal,
  Flame,
  Crown,
  type LucideIcon,
} from "lucide-react";

export type DifficultyId =
  | "easy"
  | "medium"
  | "hard"
  | "expert"
  | "impossible"
  | "grandmaster";

export interface DifficultyConfig {
  id: DifficultyId;
  name: string;
  description: string;

  color: string;
  icon: LucideIcon;

  xpReward: number;
  audioDurations: number[];

  order: number;
}

export const DIFFICULTIES: Record<
  DifficultyId,
  DifficultyConfig
> = {
  easy: {
    id: "easy",
    name: "Easy",
    description: "A relaxed introduction to music guessing.",
    color: "#24E263",
    icon: SignalLow,

    xpReward: 50,
    audioDurations: [
      5000, 8000, 12000, 16000, 22000, 30000,
    ],

    order: 1,
  },

  medium: {
    id: "medium",
    name: "Medium",
    description: "Put your music knowledge to the test.",
    color: "#EAB308",
    icon: SignalMedium,

    xpReward: 100,
    audioDurations: [
      3000, 5000, 8000, 12000, 16000, 22000,
    ],

    order: 2,
  },

  hard: {
    id: "hard",
    name: "Hard",
    description: "For experienced music enthusiasts.",
    color: "#F97316",
    icon: SignalHigh,

    xpReward: 200,
    audioDurations: [
      2000, 3000, 5000, 8000, 12000, 16000,
    ],

    order: 3,
  },

  expert: {
    id: "expert",
    name: "Expert",
    description: "Recognise songs from a single second.",
    color: "#EF4444",
    icon: Signal,

    xpReward: 350,
    audioDurations: [
      1000, 2000, 3000, 5000, 8000, 12000,
    ],

    order: 4,
  },

  impossible: {
    id: "impossible",
    name: "Impossible",
    description: "Only the sharpest ears will succeed.",
    color: "#A855F7",
    icon: Flame,

    xpReward: 500,
    audioDurations: [
      500, 1000, 2000, 3000, 5000, 8000,
    ],

    order: 5,
  },

  grandmaster: {
    id: "grandmaster",
    name: "Grandmaster",
    description: "The ultimate test of musical recognition.",
    color: "#38BDF8",
    icon: Crown,

    xpReward: 1000,
    audioDurations: [
      250, 500, 1000, 2000, 3000, 5000,
    ],

    order: 6,
  },
};

export const DIFFICULTY_LIST = Object.values(
  DIFFICULTIES
).sort((a, b) => a.order - b.order);

export function isDifficultyId(
  value: string
): value is DifficultyId {
  return Object.prototype.hasOwnProperty.call(
    DIFFICULTIES,
    value
  );
}

export function getDifficulty(id: DifficultyId) {
  return DIFFICULTIES[id];
}
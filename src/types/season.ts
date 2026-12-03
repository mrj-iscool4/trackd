export type SeasonStatus =
  | "upcoming"
  | "active"
  | "finalising"
  | "completed"
  | "cancelled";

export type SeasonRewardType =
  | "champion"
  | "elite"
  | "contender";

export interface CompetitiveSeason {
  id: string;
  number: number;
  name: string;
  description?: string | null;
  startsAt: string;
  endsAt: string;
  status: SeasonStatus;
  finalisedAt?: string | null;
}

export interface SeasonOverview {
  currentSeason: CompetitiveSeason | null;
  upcomingSeason: CompetitiveSeason | null;
  previousSeasons: CompetitiveSeason[];
}

export interface SeasonPlayer {
  rank: number;
  userId: string;
  username: string;
  displayName: string;
  avatar: string | null;
  verified: boolean;
  score: number;

  title: {
    name: string;
    color: string;
    rarity: string;
  } | null;

  reward: {
    type: SeasonRewardType;
    title: string;
  } | null;
}

export interface SeasonLeaderboardData {
  season: CompetitiveSeason;
  totalPlayers: number;
  limit: number;
  offset: number;
  players: SeasonPlayer[];

  currentPlayer: Pick<
    SeasonPlayer,
    | "rank"
    | "userId"
    | "username"
    | "displayName"
    | "avatar"
    | "score"
  > | null;
}

export interface HallOfFamePlayer {
  seasonId: string;
  seasonNumber: number;
  seasonName: string;
  userId: string;
  username: string;
  displayName: string;
  avatar: string | null;
  verified: boolean;
  score: number;
  rank: number;
  rewardTitle: string | null;
}

export interface PlayerSeasonResult {
  seasonId: string;
  seasonNumber: number;
  seasonName: string;
  rank: number;
  score: number;
  rewardType: SeasonRewardType | null;
  rewardTitle: string | null;
}

import type {
  CommunityCategory,
  CommunityMessage,
  CommunityViewer,
  ChannelPermissions,
} from "@/types/community";

export interface ResolvedMention {
  userId: string;
  username: string;
}

export type RoomMessage = CommunityMessage & {
  mentions: ResolvedMention[];
  mentionsMe: boolean;
};

export interface RoomSuccess {
  success: true;
}

export interface RoomFailure {
  success: false;
  error: string;
  code?: string;
  reason?: string;
}

export type RoomResult<T extends RoomSuccess> =
  T | RoomFailure;

export interface RoomSnapshot extends RoomSuccess {
  channelId: string;
  permissions: ChannelPermissions;
  messages: RoomMessage[];
  hasMore: boolean;
}

export interface RoomDirectory extends RoomSuccess {
  categories: CommunityCategory[];
  unread: Record<string, number>;
}

export interface OnlineMember extends CommunityViewer {
  typing: boolean;
}

export interface InboxItem {
  messageId: string;
  channelId: string;
  channelName: string;
  authorName: string;
  createdAt: string;
  mention: boolean;
  unread: boolean;
}

export interface BlockedPlayer {
  id: string;
  username: string;
  displayName: string;
}

export const REPORT_CATEGORIES = [
  "spam",
  "harassment",
  "hate_speech",
  "threats",
  "sexual_content",
  "personal_information",
  "child_safety",
  "spoilers",
  "other",
] as const;

export type ReportCategory =
  (typeof REPORT_CATEGORIES)[number];

export interface StaffReport {
  id: string;
  message_id: string;
  category: string;
  description: string | null;
  evidence: {
    messageId?: string;
    authorId?: string | null;
    channelId?: string;
    content?: string;
    createdAt?: string;
  };
  status: string;
  created_at: string;
}

export interface StaffRestriction {
  id: string;
  user_id: string;
  username: string | null;
  restriction_type: "timeout" | "ban";
  reason: string;
  issued_at: string;
  expires_at: string | null;
}

export interface BlockedWord {
  id: string;
  word: string;
  match_type: "whole_word" | "substring";
  action: "block" | "ban";
  ban_duration_seconds: number;
  reason: string;
  enabled: boolean;
}

export interface AutoModRules {
  max_mentions_per_message: number;
  max_mentions_per_minute: number;
  mass_mention_ban_seconds: number;
  repeated_word_violation_limit: number;
  repeated_word_ban_seconds: number;
}

export interface CommunityAuditEntry {
  id: string;
  action: string;
  actor_id: string | null;
  target_user_id: string | null;
  created_at: string;
}

export interface CommunityAdminData extends RoomSuccess {
  reports: StaffReport[];
  restrictions: StaffRestriction[];
  words: BlockedWord[];
  rules: AutoModRules | null;
  logs: CommunityAuditEntry[];
}

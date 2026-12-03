
import type { z } from "zod";

import type {
  communityRoleSchema,
  communityAccessSchema,
  communityAccessReasonSchema,
  channelPermissionsSchema,
  communityChannelSchema,
  communityCategorySchema,
  communityTitleSchema,
  messageAuthorSchema,
  messageReplySchema,
  messageReactionSchema,
  communityMessageSchema,
  activeMessageSchema,
  deletedMessageSchema,
  messagePaginationSchema,
  messageHistoryResponseSchema,
  messageMutationResponseSchema,
  messageDeleteResponseSchema,
  communityFailureSchema,
  sendMessageInputSchema,
  editMessageInputSchema,
  getMessagesInputSchema,
} from "@/lib/community/validation";

// =========================================
// COMMUNITY ACCESS
// =========================================

export type CommunityRole =
  z.infer<typeof communityRoleSchema>;

export type CommunityAccess =
  z.infer<typeof communityAccessSchema>;

export type CommunityAccessReason =
  z.infer<typeof communityAccessReasonSchema>;

// =========================================
// CHANNELS
// =========================================

export type ChannelPermissions =
  z.infer<typeof channelPermissionsSchema>;

export type CommunityChannel =
  z.infer<typeof communityChannelSchema>;

export type CommunityCategory =
  z.infer<typeof communityCategorySchema>;

// =========================================
// MESSAGES
// =========================================

export type CommunityTitle =
  z.infer<typeof communityTitleSchema>;

export type MessageAuthor =
  z.infer<typeof messageAuthorSchema>;

export type MessageReply =
  z.infer<typeof messageReplySchema>;

export type MessageReaction =
  z.infer<typeof messageReactionSchema>;

export type CommunityMessage =
  z.infer<typeof communityMessageSchema>;

export type ActiveCommunityMessage =
  z.infer<typeof activeMessageSchema>;

export type DeletedCommunityMessage =
  z.infer<typeof deletedMessageSchema>;

export type MessagePagination =
  z.infer<typeof messagePaginationSchema>;

// =========================================
// RESPONSES
// =========================================

export type CommunityFailure =
  z.infer<typeof communityFailureSchema>;

export type MessageHistoryResponse =
  z.infer<typeof messageHistoryResponseSchema>;

export type MessageMutationResponse =
  z.infer<typeof messageMutationResponseSchema>;

export type MessageDeleteResponse =
  z.infer<typeof messageDeleteResponseSchema>;

// =========================================
// INPUTS
// =========================================

export type SendMessageInput =
  z.input<typeof sendMessageInputSchema>;

export type EditMessageInput =
  z.input<typeof editMessageInputSchema>;

export type GetMessagesInput =
  z.input<typeof getMessagesInputSchema>;

// =========================================
// REALTIME
// =========================================

export type CommunityConnectionStatus =
  | "connecting"
  | "connected"
  | "reconnecting"
  | "disconnected"
  | "error";

// =========================================
// OPTIMISTIC MESSAGES
// =========================================

export interface PendingCommunityMessage {
  clientMessageId: string;
  channelId: string;
  content: string;
  replyToId: string | null;
  createdAt: string;

  status:
    | "sending"
    | "failed";
}

// =========================================
// COMMUNITY BOOTSTRAP
// =========================================

export interface CommunityViewer {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  role: CommunityRole;
  verified: boolean;
}

export interface CommunityBootstrap {
  viewer: CommunityViewer;
  categories: CommunityCategory[];
  initialChannelId: string | null;
  initialMessages: CommunityMessage[];
  pagination: MessagePagination;
}

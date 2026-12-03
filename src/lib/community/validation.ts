
import { z } from "zod";

// =========================================
// ENUMS
// =========================================

export const communityRoleSchema = z.enum([
  "owner",
  "administrator",
  "developer",
  "moderator",
  "member",
]);

export const channelTypeSchema = z.enum([
  "text",
  "announcement",
  "rules",
]);

export const notificationLevelSchema = z.enum([
  "all",
  "mentions",
  "none",
]);

export const communityAccessReasonSchema = z.enum([
  "authentication_required",
  "profile_unavailable",
  "setup_required",
  "legal_requirements_required",
  "account_restricted",
  "community_banned",
  "maintenance",
  "community_disabled",
  "community_maintenance",
  "service_unavailable",
]);

// =========================================
// ACCESS
// =========================================

export const communityAccessSchema =
  z.discriminatedUnion("allowed", [
    z.object({
      allowed: z.literal(true),
      reason: z.null(),
      role: communityRoleSchema,
      timedOut: z.boolean(),
      timeoutUntil: z.string().nullable(),
    }),

    z.object({
      allowed: z.literal(false),
      reason: communityAccessReasonSchema,
    }),
  ]);

// =========================================
// CHANNEL PERMISSIONS
// =========================================

export const channelPermissionsSchema = z.object({
  canView: z.boolean(),
  canSend: z.boolean(),
  canReact: z.boolean(),
  canReply: z.boolean(),
  canMention: z.boolean(),
  timedOut: z.boolean(),
});

// =========================================
// CHANNELS & CATEGORIES
// =========================================

export const communityChannelSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  description: z.string().nullable(),
  type: channelTypeSchema,
  position: z.number().int(),
  locked: z.boolean(),
  slowModeSeconds: z.number().int().nonnegative(),
  permissions: channelPermissionsSchema,
  muted: z.boolean(),
  notificationLevel: notificationLevelSchema,
});

export const communityCategorySchema = z.object({
  id: z.uuid(),
  name: z.string(),
  description: z.string().nullable(),
  position: z.number().int(),
  channels: z.array(communityChannelSchema),
});

export const communityChannelsResponseSchema =
  z.discriminatedUnion("success", [
    z.object({
      success: z.literal(true),
      categories: z.array(communityCategorySchema),
    }),

    z.object({
      success: z.literal(false),
      reason: communityAccessReasonSchema,
      categories: z.array(communityCategorySchema),
    }),
  ]);

// =========================================
// PLAYER TITLE
// =========================================

export const communityTitleSchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string().nullable(),
  rarity: z.string(),
  icon: z.string().nullable(),
});

// =========================================
// MESSAGE AUTHOR
// =========================================

export const messageAuthorSchema = z.object({
  id: z.uuid().nullable(),
  username: z.string().nullable(),
  displayName: z.string(),
  avatarUrl: z.string().nullable(),
  role: communityRoleSchema,
  verified: z.boolean(),
  title: communityTitleSchema.nullable(),
});

// =========================================
// MESSAGE REPLIES
// =========================================

export const messageReplySchema =
  z.discriminatedUnion("unavailable", [
    z.object({
      id: z.uuid(),
      unavailable: z.literal(true),
    }),

    z.object({
      id: z.uuid(),
      unavailable: z.literal(false),
      content: z.string(),
      authorName: z.string(),
    }),
  ]);

// =========================================
// REACTIONS
// =========================================

export const messageReactionSchema = z.object({
  emoji: z.string(),
  count: z.number().int().nonnegative(),
  reacted: z.boolean(),
});

// =========================================
// MESSAGES
// =========================================

const messageBaseSchema = z.object({
  id: z.uuid(),
  channelId: z.uuid(),
  createdAt: z.string(),
  isOwnMessage: z.boolean(),
  pinned: z.boolean(),
  reactions: z.array(messageReactionSchema),
  replyTo: messageReplySchema.nullable(),
});

export const activeMessageSchema =
  messageBaseSchema.extend({
    deleted: z.literal(false),
    content: z.string(),

    type: z.enum([
      "user",
      "system",
      "announcement",
    ]),

    editedAt: z.string().nullable(),
    author: messageAuthorSchema,
  });

export const deletedMessageSchema =
  messageBaseSchema.extend({
    deleted: z.literal(true),
    content: z.null(),
    deletedAt: z.string(),
    author: z.null(),
    replyTo: z.null(),
    pinned: z.literal(false),
    isOwnMessage: z.literal(false),
  });

export const communityMessageSchema =
  z.discriminatedUnion("deleted", [
    activeMessageSchema,
    deletedMessageSchema,
  ]);

// =========================================
// PAGINATION
// =========================================

export const messagePaginationSchema = z.object({
  hasMore: z.boolean(),
  nextCursor: z.uuid().nullable(),
});

// =========================================
// RPC RESPONSES
// =========================================

export const communityFailureSchema = z.object({
  success: z.literal(false),
  error: z.string(),

  retryAfter: z.number().positive().optional(),
  maxLength: z.number().positive().optional(),

  code: z.enum([
    "automod_blocked",
    "automod_banned",
  ]).optional(),

  rule: z.enum([
    "mention_spam",
    "mass_mention",
    "blocked_word",
    "severe_blocked_word",
  ]).optional(),

  banned: z.boolean().optional(),
});

export const messageHistoryResponseSchema =
  z.discriminatedUnion("success", [
    z.object({
      success: z.literal(true),
      channelId: z.uuid(),
      messages: z.array(communityMessageSchema),
      pagination: messagePaginationSchema,
    }),

    communityFailureSchema,
  ]);

export const messageMutationResponseSchema =
  z.discriminatedUnion("success", [
    z.object({
      success: z.literal(true),
      duplicate: z.boolean().optional(),
      message: communityMessageSchema,
    }),

    communityFailureSchema,
  ]);

export const messageDeleteResponseSchema =
  z.discriminatedUnion("success", [
    z.object({
      success: z.literal(true),
      messageId: z.uuid(),
      alreadyDeleted: z.boolean(),
    }),

    communityFailureSchema,
  ]);

// =========================================
// CLIENT INPUTS
// =========================================

export const sendMessageInputSchema = z.object({
  channelId: z.uuid(),
  clientMessageId: z.uuid(),
  content: z.string().trim().min(1).max(4000),
  replyToId: z.uuid().nullable().optional(),
});

export const editMessageInputSchema = z.object({
  messageId: z.uuid(),
  content: z.string().trim().min(1).max(4000),
});

export const getMessagesInputSchema = z.object({
  channelId: z.uuid(),
  limit: z.number().int().min(1).max(100).default(50),
  beforeId: z.uuid().nullable().optional(),
});

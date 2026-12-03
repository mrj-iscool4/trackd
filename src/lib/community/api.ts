
"use client";

import { z } from "zod";
import { createClient } from "@/lib/supabase/client";

import {
  communityMessageSchema,
  communityCategorySchema,
  communityRoleSchema,
  channelPermissionsSchema,
} from "@/lib/community/validation";

import type {
  RoomResult,
  RoomSuccess,
} from "@/types/community-room";

const success = z.object({
  success: z.literal(true),
});

const failure = z.object({
  success: z.literal(false),
  error: z.string().optional(),
  code: z.string().optional(),
  reason: z.string().optional(),
});

const roomMessage = z.intersection(
  communityMessageSchema,
  z.object({
    mentions: z.array(
      z.object({
        userId: z.uuid(),
        username: z.string(),
      })
    ),
    mentionsMe: z.boolean(),
  })
);

const player = z.object({
  id: z.uuid(),
  username: z.string(),
  displayName: z.string(),
  avatarUrl: z.string().nullable(),
  role: communityRoleSchema,
  verified: z.boolean(),
});

const snapshotSchema = success.extend({
  channelId: z.uuid(),
  permissions: channelPermissionsSchema,
  messages: z.array(roomMessage),
  hasMore: z.boolean(),
});

const directorySchema = success.extend({
  categories: z.array(communityCategorySchema),
  unread: z.record(
    z.string(),
    z.number().int().nonnegative()
  ),
});

const presenceSchema = success.extend({
  members: z.array(
    player.extend({
      typing: z.boolean(),
    })
  ),
});

const inboxSchema = success.extend({
  items: z.array(
    z.object({
      messageId: z.uuid(),
      channelId: z.uuid(),
      channelName: z.string(),
      authorName: z.string(),
      createdAt: z.string(),
      mention: z.boolean(),
      unread: z.boolean(),
    })
  ),
});

const pinsSchema = success.extend({
  messages: z.array(roomMessage),
});

const blocksSchema = success.extend({
  players: z.array(
    player.pick({
      id: true,
      username: true,
      displayName: true,
    })
  ),
});

const adminSchema = success.extend({
  reports: z.array(
    z.object({
      id: z.uuid(),
      message_id: z.uuid(),
      category: z.string(),
      description: z.string().nullable(),
      evidence: z.object({
        messageId: z.string().optional(),
        authorId: z.string().nullable().optional(),
        channelId: z.string().optional(),
        content: z.string().optional(),
        createdAt: z.string().optional(),
      }),
      status: z.string(),
      created_at: z.string(),
    })
  ),

  restrictions: z.array(
    z.object({
      id: z.uuid(),
      user_id: z.uuid(),
      username: z.string().nullable(),
      restriction_type: z.enum(["timeout", "ban"]),
      reason: z.string(),
      issued_at: z.string(),
      expires_at: z.string().nullable(),
    })
  ),

  words: z.array(
    z.object({
      id: z.uuid(),
      word: z.string(),
      match_type: z.enum(["whole_word", "substring"]),
      action: z.enum(["block", "ban"]),
      ban_duration_seconds: z.number(),
      reason: z.string(),
      enabled: z.boolean(),
    })
  ),

  rules: z.object({
    max_mentions_per_message: z.number(),
    max_mentions_per_minute: z.number(),
    mass_mention_ban_seconds: z.number(),
    repeated_word_violation_limit: z.number(),
    repeated_word_ban_seconds: z.number(),
  }).nullable(),

  logs: z.array(
    z.object({
      id: z.uuid(),
      action: z.string(),
      actor_id: z.uuid().nullable(),
      target_user_id: z.uuid().nullable(),
      created_at: z.string(),
    })
  ),
});

export type CommunityBrowserClient =
  ReturnType<typeof createClient>;

type RpcName =
  | "get_community_room"
  | "get_community_room_directory"
  | "update_community_presence"
  | "mark_community_channel_read"
  | "set_community_channel_preferences"
  | "get_community_inbox"
  | "get_community_pins"
  | "get_my_community_blocks"
  | "community_command"
  | "get_community_admin"
  | "community_admin_command";

interface RpcTransport {
  rpc(
    name: RpcName,
    args: Record<string, unknown>
  ): PromiseLike<{
    data: unknown;
    error: { code?: string } | null;
  }>;
}

async function request<T extends RoomSuccess>(
  client: CommunityBrowserClient,
  name: RpcName,
  args: Record<string, unknown>,
  schema: z.ZodType<T>
): Promise<RoomResult<T>> {
  try {
    const transport =
      client as unknown as RpcTransport;

    const { data, error } =
      await transport.rpc(name, args);

    if (error) {
      console.error(
        "[COMMUNITY]",
        name,
        error.code
      );

      return {
        success: false,
        error: "Unable to complete your request.",
      };
    }

    const rejected = failure.safeParse(data);

    if (rejected.success) {
      return {
        ...rejected.data,
        error:
          rejected.data.error ??
          "Community access unavailable.",
      };
    }

    const parsed = schema.safeParse(data);

    if (!parsed.success) {
      console.error(
        "[COMMUNITY] Invalid response:",
        name,
        parsed.error.issues.map(
          (issue) => issue.path.join(".")
        )
      );

      return {
        success: false,
        error: "Invalid community response.",
      };
    }

    return parsed.data;
  } catch {
    return {
      success: false,
      error: "Unable to connect to Trackd.",
    };
  }
}

export function createCommunityApi(
  client: CommunityBrowserClient
) {
  return {
    room(channelId: string, limit = 50) {
      return request(client, "get_community_room", {
        p_channel_id: channelId,
        p_limit: limit,
      }, snapshotSchema);
    },

    directory() {
      return request(
        client,
        "get_community_room_directory",
        {},
        directorySchema
      );
    },

    presence(
      channelId: string,
      typing = false,
      visible = true
    ) {
      return request(client, "update_community_presence", {
        p_channel_id: channelId,
        p_typing: typing,
        p_visible: visible,
      }, presenceSchema);
    },

    markRead(channelId: string, messageId: string) {
      return request(client, "mark_community_channel_read", {
        p_channel_id: channelId,
        p_message_id: messageId,
      }, success);
    },

    preferences(
      channelId: string,
      muted: boolean,
      level: "all" | "mentions" | "none"
    ) {
      return request(
        client,
        "set_community_channel_preferences",
        {
          p_channel_id: channelId,
          p_muted: muted,
          p_notification_level: level,
        },
        success
      );
    },

    inbox() {
      return request(
        client,
        "get_community_inbox",
        {},
        inboxSchema
      );
    },

    pins(channelId: string) {
      return request(client, "get_community_pins", {
        p_channel_id: channelId,
      }, pinsSchema);
    },

    blocks() {
      return request(
        client,
        "get_my_community_blocks",
        {},
        blocksSchema
      );
    },

    command(
      action: string,
      data: Record<string, unknown>
    ) {
      return request(client, "community_command", {
        p_action: action,
        p_data: data,
      }, success);
    },

    admin() {
      return request(
        client,
        "get_community_admin",
        {},
        adminSchema
      );
    },

    adminCommand(
      action: string,
      data: Record<string, unknown>
    ) {
      return request(
        client,
        "community_admin_command",
        {
          p_action: action,
          p_data: data,
        },
        success
      );
    },
  };
}

export type CommunityApi =
  ReturnType<typeof createCommunityApi>;

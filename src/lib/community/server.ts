
import "server-only";

import { cache } from "react";

import { createClient } from "@/lib/supabase/server";

import {
  communityAccessSchema,
  communityChannelsResponseSchema,
  messageHistoryResponseSchema,
} from "@/lib/community/validation";

import type {
  CommunityAccess,
  CommunityCategory,
  MessageHistoryResponse,
} from "@/types/community";

// =========================================
// COMMUNITY ACCESS
// =========================================

export const getCommunityAccess = cache(
  async (): Promise<CommunityAccess> => {
    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "get_my_community_access"
    );

    if (error) {
      console.error(
        "[COMMUNITY] Access check failed:",
        error.code
      );

      return {
        allowed: false,
        reason: "service_unavailable",
      };
    }

    const parsed =
      communityAccessSchema.safeParse(data);

    if (!parsed.success) {
      console.error(
        "[COMMUNITY] Invalid access response"
      );

      return {
        allowed: false,
        reason: "service_unavailable",
      };
    }

    return parsed.data;
  }
);

// =========================================
// CHANNEL DIRECTORY
// =========================================

export const getCommunityChannels = cache(
  async (): Promise<CommunityCategory[] | null> => {
    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "get_community_channels"
    );

    if (error) {
      console.error(
        "[COMMUNITY] Channel retrieval failed:",
        error.code
      );

      return null;
    }

    const parsed =
      communityChannelsResponseSchema.safeParse(
        data
      );

    if (
      !parsed.success ||
      !parsed.data.success
    ) {
      return null;
    }

    return parsed.data.categories;
  }
);

// =========================================
// MESSAGE HISTORY
// =========================================

export async function getCommunityMessages(
  channelId: string,
  limit = 50,
  beforeId: string | null = null
): Promise<MessageHistoryResponse> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "get_community_messages",
    {
      p_channel_id: channelId,
      p_limit: limit,
      p_before_id: beforeId,
    }
  );

  if (error) {
    console.error(
      "[COMMUNITY] Message history failed:",
      error.code
    );

    return {
      success: false,
      error: "Unable to retrieve messages.",
    };
  }

  const parsed =
    messageHistoryResponseSchema.safeParse(data);

  if (!parsed.success) {
    console.error(
      "[COMMUNITY] Invalid message history response"
    );

    return {
      success: false,
      error: "Invalid message history response.",
    };
  }

  return parsed.data;
}

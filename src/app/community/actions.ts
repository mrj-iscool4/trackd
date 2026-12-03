
"use server";

import { z } from "zod";

import { createClient } from "@/lib/supabase/server";

import { getCommunityMessages } from "@/lib/community/server";

import {
  sendMessageInputSchema,
  editMessageInputSchema,
  getMessagesInputSchema,
  messageMutationResponseSchema,
  messageDeleteResponseSchema,
} from "@/lib/community/validation";

import type {
  SendMessageInput,
  EditMessageInput,
  GetMessagesInput,
  MessageMutationResponse,
  MessageDeleteResponse,
  MessageHistoryResponse,
} from "@/types/community";

// =========================================
// FETCH MESSAGE HISTORY
// =========================================

export async function fetchMessages(
  input: GetMessagesInput
): Promise<MessageHistoryResponse> {
  const parsed =
    getMessagesInputSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error: "Invalid message history request.",
    };
  }

  return getCommunityMessages(
    parsed.data.channelId,
    parsed.data.limit,
    parsed.data.beforeId ?? null
  );
}

// =========================================
// SEND MESSAGE
// =========================================

export async function sendMessage(
  input: SendMessageInput
): Promise<MessageMutationResponse> {
  const parsed =
    sendMessageInputSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error: "Invalid message.",
    };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "send_community_message",
    {
      p_channel_id: parsed.data.channelId,
      p_content: parsed.data.content,
      p_client_message_id:
        parsed.data.clientMessageId,
      p_reply_to_id:
        parsed.data.replyToId ?? null,
    }
  );

  if (error) {
    console.error(
      "[COMMUNITY] Send failed:",
      error.code
    );

    return {
      success: false,
      error: "Unable to send your message.",
    };
  }

  const result =
    messageMutationResponseSchema.safeParse(data);

  if (!result.success) {
    return {
      success: false,
      error: "Unable to confirm message delivery.",
    };
  }

  return result.data;
}

// =========================================
// EDIT MESSAGE
// =========================================

export async function editMessage(
  input: EditMessageInput
): Promise<MessageMutationResponse> {
  const parsed =
    editMessageInputSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error: "Invalid message.",
    };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "edit_community_message",
    {
      p_message_id: parsed.data.messageId,
      p_content: parsed.data.content,
    }
  );

  if (error) {
    console.error(
      "[COMMUNITY] Edit failed:",
      error.code
    );

    return {
      success: false,
      error: "Unable to edit your message.",
    };
  }

  const result =
    messageMutationResponseSchema.safeParse(data);

  if (!result.success) {
    return {
      success: false,
      error: "Unable to confirm message update.",
    };
  }

  return result.data;
}

// =========================================
// DELETE MESSAGE
// =========================================

export async function deleteMessage(
  messageId: string
): Promise<MessageDeleteResponse> {
  const parsed = z.uuid().safeParse(messageId);

  if (!parsed.success) {
    return {
      success: false,
      error: "Invalid message identifier.",
    };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "delete_community_message",
    {
      p_message_id: parsed.data,
    }
  );

  if (error) {
    console.error(
      "[COMMUNITY] Delete failed:",
      error.code
    );

    return {
      success: false,
      error: "Unable to delete your message.",
    };
  }

  const result =
    messageDeleteResponseSchema.safeParse(data);

  if (!result.success) {
    return {
      success: false,
      error: "Unable to confirm message deletion.",
    };
  }

  return result.data;
}

// =========================================
// RETRIEVE INDIVIDUAL MESSAGE
// =========================================

export async function fetchMessage(
  messageId: string
): Promise<MessageMutationResponse> {
  const parsed = z.uuid().safeParse(messageId);

  if (!parsed.success) {
    return {
      success: false,
      error: "Invalid message identifier.",
    };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "get_community_message",
    {
      p_message_id: parsed.data,
    }
  );

  if (error) {
    return {
      success: false,
      error: "Unable to retrieve message.",
    };
  }

  const result =
    messageMutationResponseSchema.safeParse(data);

  if (!result.success) {
    return {
      success: false,
      error: "Invalid message response.",
    };
  }

  return result.data;
}


"use server";

import { z } from "zod";

import { createClient } from
  "@/lib/supabase/server";

import { COMMUNITY_EMOJIS } from
  "@/config/community";

import { messageMutationResponseSchema } from
  "@/lib/community/validation";

import type { MessageMutationResponse } from
  "@/types/community";

const reactionInputSchema = z.object({
  messageId: z.uuid(),

  emoji: z.string().refine(
    (emoji) =>
      COMMUNITY_EMOJIS.some(
        (allowed) => allowed === emoji
      ),
    "Unsupported emoji"
  ),

  reacted: z.boolean(),
});

interface ReactionInput {
  messageId: string;
  emoji: string;
  reacted: boolean;
}

export async function setReaction(
  input: ReactionInput
): Promise<MessageMutationResponse> {
  const parsed =
    reactionInputSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error: "Invalid reaction request.",
    };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "set_community_reaction",
    {
      p_message_id: parsed.data.messageId,
      p_emoji: parsed.data.emoji,
      p_reacted: parsed.data.reacted,
    }
  );

  if (error) {
    console.error(
      "[COMMUNITY] Reaction failed:",
      error.code
    );

    return {
      success: false,
      error: "Unable to update reaction.",
    };
  }

  const result =
    messageMutationResponseSchema.safeParse(data);

  if (!result.success) {
    return {
      success: false,
      error: "Invalid reaction response.",
    };
  }

  return result.data;
}

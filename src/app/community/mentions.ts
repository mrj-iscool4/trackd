
"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { communityRoleSchema } from "@/lib/community/validation";

const inputSchema = z.object({
  channelId: z.uuid(),
  query: z.string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{2,24}$/),
});

const playerSchema = z.object({
  id: z.uuid(),
  username: z.string(),
  displayName: z.string(),
  avatarUrl: z.string().nullable(),
  role: communityRoleSchema,
  verified: z.boolean(),
});

const responseSchema = z.discriminatedUnion("success", [
  z.object({
    success: z.literal(true),
    players: z.array(playerSchema).max(8),
  }),
  z.object({
    success: z.literal(false),
    error: z.string(),
    retryAfter: z.number().optional(),
  }),
]);

export async function searchMentions(
  input: {
    channelId: string;
    query: string;
  }
): Promise<z.infer<typeof responseSchema>> {
  const parsed = inputSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: true,
      players: [],
    };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "search_community_mentions",
    {
      p_channel_id: parsed.data.channelId,
      p_query: parsed.data.query,
    }
  );

  if (error) {
    console.error(
      "[COMMUNITY] Mention search:",
      error.code
    );

    return {
      success: false,
      error: "Unable to search players.",
    };
  }

  const result = responseSchema.safeParse(data);

  if (!result.success) {
    return {
      success: false,
      error: "Invalid mention search response.",
    };
  }

  return result.data;
}

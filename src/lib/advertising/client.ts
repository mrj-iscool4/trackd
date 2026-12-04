"use client";

import { createClient } from "@/lib/supabase/client";
import { advertisingResponseSchema } from "./validation";
import type {
  AdvertisingPlacement,
  AdvertisingResponse,
} from "@/types/advertising";

// The RPC is new, so generated Supabase database types may not yet include it.
// Keep the cast at the transport boundary and validate the entire response.
type AdvertisingRpcClient = {
  rpc(
    name: "get_advertising",
    args: { p_placement: AdvertisingPlacement },
  ): PromiseLike<{ data: unknown; error: unknown }>;
};

export async function getAdvertising(
  placement: AdvertisingPlacement,
): Promise<AdvertisingResponse | null> {
  try {
    const client = (await createClient()) as unknown as AdvertisingRpcClient;
    const { data, error } = await client.rpc("get_advertising", {
      p_placement: placement,
    });

    if (error) return null;

    const parsed = advertisingResponseSchema.safeParse(data);

    if (!parsed.success) return null;

    if (parsed.data.enabled && parsed.data.placement !== placement) {
      return null;
    }

    return parsed.data;
  } catch {
    // Advertising must never prevent the main site from loading.
    return null;
  }
}

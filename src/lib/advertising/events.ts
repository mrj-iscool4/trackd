"use client";
import { createClient } from "@/lib/supabase/client";
export async function recordAdvertisingEvent(id: string, event: "impression" | "click") {
  try {
    const client = (await createClient()) as unknown as {rpc(name:string,args:Record<string,unknown>):PromiseLike<unknown>};
    await client.rpc("record_advertising_event", {p_creative:id,p_event:event});
  } catch { /* Analytics must never block navigation. */ }
}

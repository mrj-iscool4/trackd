"use client";
import { createClient } from "@/lib/supabase/client";
import { z } from "zod";

export const christmasSlug = "christmas-2026";
const reward = z.object({kind:z.enum(["xp","title","badge","banner","frame","theme"]),id:z.string(),name:z.string(),amount:z.number().int().positive().optional()});
const door = z.object({date:z.string(),rewards:z.array(reward),status:z.enum(["claimed","closed","locked","available","catchup","missed"])});
const milestone = z.object({threshold:z.number(),rewards:z.array(reward),claimed:z.boolean()});
const event = z.object({slug:z.string(),name:z.string(),description:z.string(),banner:z.string(),startsOn:z.string(),endsOn:z.string(),today:z.string(),active:z.boolean(),freeCatchup:z.boolean(),signedIn:z.boolean(),doors:z.array(door),milestones:z.array(milestone)});
const inventory = z.array(z.object({event:z.string(),source:z.string(),claimedAt:z.string(),rewards:z.array(reward)}));
const admin = z.array(z.object({slug:z.string(),name:z.string(),startsOn:z.string(),endsOn:z.string(),enabled:z.boolean(),freeCatchup:z.boolean(),claims:z.number(),players:z.number()}));
const claim = z.object({alreadyClaimed:z.boolean(),rewards:z.array(reward)});
export type Reward=z.infer<typeof reward>;
export type SeasonalEvent=z.infer<typeof event>;
export type Door=z.infer<typeof door>;
export type Inventory=z.infer<typeof inventory>;
export type AdminEvents=z.infer<typeof admin>;
type RpcClient={rpc(name:string,args?:Record<string,unknown>):PromiseLike<{data:unknown;error:unknown}>};
async function rpc<T>(name:string,schema:z.ZodType<T>,args?:Record<string,unknown>):Promise<T>{
  const client=(await createClient()) as unknown as RpcClient;
  const {data,error}=await client.rpc(name,args);
  if(error) throw new Error("The request could not be completed. Please check your account access or try again.");
  return schema.parse(data);
}
export async function getEvent(slug=christmasSlug){
  const result=await rpc("get_seasonal_event",event.nullable(),{p_slug:slug});
  if(slug===christmasSlug&&result&&(result.startsOn!=="2026-12-05"||result.endsOn!=="2026-12-25")){
    throw new Error("The Christmas calendar dates are misconfigured.");
  }
  return result;
}
export const claimDoor=(slug:string,date:string)=>rpc("claim_seasonal_door",claim,{p_slug:slug,p_date:date});
export const getInventory=()=>rpc("get_seasonal_inventory",inventory);
export const getAdminEvents=()=>rpc("admin_get_seasonal_events",admin);
export const setEvent=(slug:string,enabled:boolean,freeCatchup:boolean)=>rpc("admin_set_seasonal_event",z.boolean(),{p_slug:slug,p_enabled:enabled,p_free_catchup:freeCatchup});
export function formatDay(value:string){return new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(value+"T00:00:00Z"));}

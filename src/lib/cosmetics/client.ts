'use client';
import {createClient} from '@/lib/supabase/client';
import {inventorySchema} from './types';
type RpcClient={rpc(name:string,args?:Record<string,unknown>):PromiseLike<{data:unknown;error:unknown}>};
async function rpc(name:string,args?:Record<string,unknown>){
 const client=(await createClient()) as unknown as RpcClient;
 const {data,error}=await client.rpc(name,args);
 if(error)throw new Error('Request rejected. Check ownership, badge limit or account permissions.');
 return data;
}
export async function loadCosmetics(){return inventorySchema.parse(await rpc('get_my_cosmetics'));}
export async function equipCosmetic(id:string,equipped:boolean){if(await rpc('set_cosmetic_equipped',{p_id:id,p_equipped:equipped})!==true)throw new Error('Unable to update cosmetic.');}
export async function setAppointment(user:string,designation:string,granted:boolean,reason:string){if(await rpc('admin_set_cosmetic_appointment',{p_user:user,p_designation:designation,p_granted:granted,p_reason:reason})!==true)throw new Error('Unable to update appointment.');}

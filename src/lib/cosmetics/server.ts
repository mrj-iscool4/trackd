import 'server-only';
import {createClient} from '@/lib/supabase/server';
import {profileSchema,inventorySchema,type ProfileCosmetics} from './types';
type RpcClient={rpc(name:string,args?:Record<string,unknown>):PromiseLike<{data:unknown;error:unknown}>};
export async function getProfileCosmetics(id:string):Promise<ProfileCosmetics>{
 const client=(await createClient()) as unknown as RpcClient;
 const {data,error}=await client.rpc('get_profile_cosmetics',{p_user:id});
 if(error){console.error('Profile cosmetics RPC failed');return {items:[],appointments:[]};}
 const parsed=profileSchema.safeParse(data);
 return parsed.success?parsed.data:{items:[],appointments:[]};
}
export async function getMyCosmetics(){
 const client=(await createClient()) as unknown as RpcClient;
 const {data,error}=await client.rpc('get_my_cosmetics');
 if(error)throw new Error('Unable to load cosmetics.');
 return inventorySchema.parse(data);
}

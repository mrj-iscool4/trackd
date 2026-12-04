"use client";
import { createClient } from "@/lib/supabase/client";
export async function uploadAdvertisingArtwork(file:File):Promise<string>{
 const extensions:Record<string,string>={"image/png":"png","image/jpeg":"jpg","image/webp":"webp","image/avif":"avif"};
 const ext=extensions[file.type];if(!ext||file.size>2097152||file.size===0)throw new Error("Choose a PNG, JPEG, WebP or AVIF image up to 2 MB.");
 const client=await createClient();const {data:{user},error:authError}=await client.auth.getUser();if(authError||!user)throw new Error("Sign in as owner.");
 const path=`${user.id}/${crypto.randomUUID()}.${ext}`;const bucket=client.storage.from("advertising");const {error}=await bucket.upload(path,file,{contentType:file.type,upsert:false});if(error)throw new Error(error.message);
 return bucket.getPublicUrl(path).data.publicUrl;
}

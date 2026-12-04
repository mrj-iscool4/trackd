import {Suspense} from 'react';
import {redirect} from 'next/navigation';
import {getCurrentUser} from '@/lib/auth';
import {getMyCosmetics} from '@/lib/cosmetics/server';
import Customisation from '@/components/cosmetics/Customisation';
export const metadata={title:'Customisation | Trackd'};
async function Content(){const user=await getCurrentUser();if(!user)redirect('/auth/login');if(!user.setupCompleted)redirect('/account/setup');const items=await getMyCosmetics();return <Customisation initial={items} avatar={user.avatar} name={user.displayName} verified={user.verified} username={user.username}/>;}
export default function Page(){return <main className="w-full min-w-0 px-4 py-6 sm:px-8"><Suspense fallback={<p>Loading customisation…</p>}><Content/></Suspense></main>;}

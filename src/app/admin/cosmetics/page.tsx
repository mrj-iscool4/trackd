import {Suspense} from 'react';
import {redirect,notFound} from 'next/navigation';
import {getCurrentUser} from '@/lib/auth';
import AppointmentAdmin from '@/components/cosmetics/AppointmentAdmin';
async function Content(){const user=await getCurrentUser();if(!user)redirect('/auth/login');if(!user.setupCompleted||user.role!=='owner')notFound();return <div className="space-y-5"><div><h1 className="text-2xl font-semibold">Official appointments</h1><p className="text-sm text-muted">Unobtainable recognition · owner only</p></div><AppointmentAdmin/></div>;}
export default function Page(){return <Suspense fallback={<p>Loading appointments…</p>}><Content/></Suspense>;}

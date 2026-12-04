import Link from "next/link";
import {Suspense} from "react";
import {redirect} from "next/navigation";
import {getCurrentUser} from "@/lib/auth";
import SeasonalInventory from "@/components/events/SeasonalInventory";
async function Content(){const user=await getCurrentUser();if(!user)redirect("/auth/login");if(!user.setupCompleted)redirect("/account/setup");return <div className="space-y-5"><Link href="/account/customisation" className="inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-background">Customise profile</Link><SeasonalInventory/></div>;}
export default function Page(){return <main className="w-full min-w-0 px-4 py-6 sm:px-8"><Suspense fallback={<p>Loading collection…</p>}><Content/></Suspense></main>;}

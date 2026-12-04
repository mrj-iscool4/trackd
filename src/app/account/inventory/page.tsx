import {Suspense} from "react";
import {redirect} from "next/navigation";
import {getCurrentUser} from "@/lib/auth";
import SeasonalInventory from "@/components/events/SeasonalInventory";
async function Content(){const user=await getCurrentUser();if(!user)redirect("/auth/login");if(!user.setupCompleted)redirect("/account/setup");return <SeasonalInventory/>;}
export default function Page(){return <main className="w-full min-w-0 px-4 py-6 sm:px-8"><Suspense fallback={<p>Loading collection…</p>}><Content/></Suspense></main>;}

import {Suspense} from "react";
import {requireOwner} from "@/lib/admin/server";
import EventAdmin from "@/components/events/EventAdmin";
async function Content(){await requireOwner();return <EventAdmin/>;}
export default function Page(){return <Suspense fallback={<p>Loading events…</p>}><Content/></Suspense>;}

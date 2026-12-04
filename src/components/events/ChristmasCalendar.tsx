"use client";
import Link from "next/link";
import { useCallback,useEffect,useRef,useState } from "react";
import { useRouter } from "next/navigation";
import { Check,Gift,Lock,CalendarDays,ArrowRight,RefreshCw } from "lucide-react";
import {getEvent,claimDoor,formatDay,type SeasonalEvent,type Reward,type Door} from "@/lib/events/client";
import RewardLabel from "./RewardLabel";
const stateLabel={claimed:"Claimed",closed:"Closed",locked:"Locked",available:"Claim today",catchup:"Missed",missed:"Missed"};
export default function ChristmasCalendar(){
 const router=useRouter();
 const [data,setData]=useState<SeasonalEvent|null|undefined>(undefined);
 const [error,setError]=useState(""); const [pending,setPending]=useState<string|null>(null); const [awarded,setAwarded]=useState<Reward[]>([]); const busy=useRef(false);
 const refresh=useCallback(async()=>{try{setData(await getEvent());setError("");}catch{setError("Unable to load the calendar. Please try again.");}},[]);
 useEffect(()=>{const initial=window.setTimeout(()=>void refresh(),0);const t=window.setInterval(()=>{if(!busy.current&&document.visibilityState==="visible")void refresh();},60000);return()=>{window.clearTimeout(initial);window.clearInterval(t);};},[refresh]);
 async function claim(d:Door){if(!data||busy.current||d.status!=="available"||d.date!==data.today)return;busy.current=true;setPending(d.date);setError("");setAwarded([]);try{const result=await claimDoor(data.slug,d.date);setAwarded(result.rewards);await refresh();router.refresh();}catch{setError("Reward could not be claimed. Check your account setup and eligibility, then try again.");}finally{busy.current=false;setPending(null);}}
 if(data===undefined)return <div className="rounded-xl border border-border bg-surface p-6" role="status">{error||"Loading calendar…"}{error&&<button className="ml-3 text-primary" onClick={()=>void refresh()}>Retry</button>}</div>;
 if(!data)return <div className="rounded-xl border border-border bg-surface p-8"><h1 className="text-2xl font-semibold">Christmas Calendar</h1><p className="mt-2 text-muted">The event is currently unavailable.</p><Link className="mt-5 inline-block text-primary" href="/">Back to Discover</Link></div>;
 const count=data.doors.filter(d=>d.status==="claimed").length;
 return <div className="space-y-8">
  <section className="overflow-hidden rounded-xl border border-border bg-surface">
   <div className="h-40 bg-cover bg-center sm:h-64" style={{backgroundImage:`url('/events/christmas-2026.webp')`}} role="img" aria-label="Snow-covered Christmas tree decorated with coloured lights"/>
   <div className="flex flex-wrap items-end justify-between gap-5 p-5 sm:p-7"><div><p className="flex items-center gap-2 text-xs font-medium text-primary"><CalendarDays size={15}/>{formatDay(data.startsOn)} – {formatDay(data.endsOn)} 2026 · UTC</p><h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{data.name}</h1><p className="mt-2 text-sm text-muted">{data.description}</p></div><Link href="/account/inventory" className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm hover:bg-surface-hover">My collection <ArrowRight size={15}/></Link></div>
  </section>
  <section className="space-y-3"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-semibold">Your calendar</h2><span className="text-sm tabular-nums text-muted">{count} / {data.doors.length} claimed</span></div><div className="h-1.5 overflow-hidden rounded-full bg-surface"><div className="h-full rounded-full bg-primary" style={{width:`${data.doors.length?count/data.doors.length*100:0}%`}}/></div><p className="text-sm text-muted">Rewards are available only on their scheduled day. Missed rewards cannot be recovered. {data.active?"Claims close at midnight UTC.":"Claims are only available during the event."}</p></section>
  {!data.signedIn&&<div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface p-4"><p className="text-sm">Sign in to claim your rewards.</p><Link href="/auth/login" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-background">Sign in</Link></div>}
  {error&&<div role="alert" className="flex items-center justify-between gap-3 rounded-lg border border-red-400/30 p-3 text-sm text-red-400">{error}<button onClick={()=>void refresh()} aria-label="Refresh calendar"><RefreshCw size={17}/></button></div>}
  {awarded.length>0&&<div role="status" className="space-y-3 rounded-xl border border-primary/30 bg-surface p-4"><h2 className="font-semibold text-primary">Rewards unlocked</h2><div className="flex flex-wrap gap-5">{awarded.map((r,i)=><RewardLabel key={`${r.id}-${i}`} reward={r}/>)}</div><button onClick={()=>setAwarded([])} className="text-sm text-muted">Dismiss</button></div>}
  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-7">
   {data.doors.map(d=>{const available=d.status==="available"&&d.date===data.today;return <article key={d.date} className={`flex min-h-48 flex-col gap-3 rounded-xl border bg-surface p-4 ${available?"border-primary/60":"border-border"}`}><div className="flex items-center justify-between gap-2"><span className="text-xs font-semibold uppercase tracking-wide text-muted">{formatDay(d.date)}</span>{d.status==="claimed"?<Check size={17} className="text-primary"/>:available?<Gift size={17} className="text-primary"/>:<Lock size={15} className="text-muted"/>}</div><div className="flex-1 space-y-3">{d.rewards.map((r,i)=><RewardLabel key={`${r.id}-${i}`} reward={r}/>)}</div><button type="button" disabled={!available||!data.signedIn||pending!==null} onClick={()=>void claim(d)} className={`min-h-9 rounded-md px-2 py-2 text-xs font-semibold ${available&&data.signedIn?"bg-primary text-background hover:bg-primary-hover disabled:opacity-50":"bg-background text-muted"}`}>{pending===d.date?"Claiming…":stateLabel[d.status]}</button></article>;})}
  </div>
  <section className="space-y-3"><h2 className="text-xl font-semibold">Milestone rewards</h2><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{data.milestones.map(m=><div key={m.threshold} className="space-y-3 rounded-xl border border-border bg-surface p-4"><div className="flex items-center justify-between gap-2"><p className="font-semibold">{m.threshold} doors</p>{m.claimed&&<Check size={18} className="text-primary"/>}</div>{m.rewards.map((r,i)=><RewardLabel key={`${r.id}-${i}`} reward={r}/>)}</div>)}</div></section>
  <p className="text-xs text-muted">Titles and XP are credited to your account. Cosmetic collectibles are stored in your inventory; profile equipping is not yet available.</p>
 </div>;
}

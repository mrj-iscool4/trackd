import {Gift, Snowflake, Star, ShieldCheck, UserRound, Leaf, Moon, Award} from 'lucide-react';
import type {Cosmetic,ProfileCosmetics} from '@/lib/cosmetics/types';
import {appointmentNames} from '@/lib/cosmetics/types';
import {getRarity} from '@/config/rarities';
export function BannerArt({item}:{item:Cosmetic}){
 const northern=item.id==='xmas26_northern_lights';
 const midnight=item.id==='xmas26_midnight_snow';
 const arctic=item.id==='xmas26_arctic';
 const sky=northern?'#142f32':midnight?'#191e38':arctic?'#264453':'#172c41';
 return <svg aria-hidden="true" viewBox="0 0 800 240" preserveAspectRatio="xMidYMid slice" className="size-full"><rect width="800" height="240" fill={sky}/>{Array.from({length:28},(_,i)=><circle key={i} cx={(i*73+19)%800} cy={(i*31+12)%150} r={i%3===0?2:1} fill="#DCEEF6" opacity=".65"/>)}{northern&&<><path d="M0 35Q200 125 400 45T800 65L800 95Q600 45 400 105T0 80Z" fill="#4ADE80" opacity=".32"/><path d="M0 25Q220 90 400 35T800 40" fill="none" stroke="#A78BFA" strokeWidth="12" opacity=".45"/></>}{midnight&&<circle cx="620" cy="55" r="27" fill="#E2E8F0"/>}<path d="M0 188L130 72L220 150L335 42L460 152L570 86L685 140L800 65V240H0Z" fill={arctic?'#8CAABB':'#39576A'}/><path d="M0 220L130 168L240 211L420 140L590 204L740 146L800 190V240H0Z" fill={arctic?'#D1E5ED':'#7096A9'}/><path d="M0 240V225Q200 188 400 224T800 211V240Z" fill="#DCEAF1" opacity=".75"/></svg>;
}
export function CosmeticIcon({item,size=24}:{item:Cosmetic;size?:number}){
 const Icon=item.id.includes('snowflake')?Snowflake:item.id.includes('holly')||item.id.includes('mistletoe')?Leaf:item.id.includes('star')?Star:item.id.includes('eve')?Moon:item.id.includes('completionist')||item.id.includes('participant')?Award:Gift;
 return <Icon size={size} style={{color:item.color}} aria-hidden="true"/>;
}
export function FrameArt({item}:{item:Cosmetic}){
 return <span aria-hidden="true" className="pointer-events-none absolute -inset-1 rounded-full border-[3px]" style={{borderColor:item.color,outline:item.id==='xmas26_candy_cane'?'2px dashed #F5F7F5':item.id==='xmas26_christmas_lights'?'2px dotted #FBBF24':`1px solid ${item.color}`}}/>;
}
export function ProfileBadges({cosmetics}:{cosmetics:ProfileCosmetics}){
 return <>{cosmetics.items.filter(i=>i.kind==='badge').map(i=><span key={i.id} title={`${i.name} — ${getRarity(i.rarity).label}`} className="inline-flex items-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs"><CosmeticIcon item={i} size={15}/>{i.name}</span>)}{cosmetics.appointments.map(a=><span key={a} title="Official Trackd appointment · Unobtainable" className="inline-flex items-center gap-1.5 rounded-md border border-red-400/30 bg-red-400/5 px-2 py-1 text-xs font-medium text-red-300"><ShieldCheck size={15}/>{appointmentNames[a]}</span>)}</>;
}
export function CosmeticPreview({item}:{item:Cosmetic}){
 if(item.kind==='banner')return <div className="h-24 overflow-hidden rounded-md"><BannerArt item={item}/></div>;
 return <div className="flex h-24 items-center justify-center rounded-md bg-background" style={item.kind==='theme'?{border:`1px solid ${item.color}66`}:undefined}>{item.kind==='frame'?<div className="relative flex size-12 items-center justify-center rounded-full bg-surface-hover"><UserRound size={25}/><FrameArt item={item}/></div>:item.kind==='theme'?<div className="w-24 space-y-2"><div className="h-3 rounded" style={{backgroundColor:item.color}}/><div className="h-2 rounded bg-border"/><div className="h-2 w-2/3 rounded bg-border"/></div>:<CosmeticIcon item={item} size={36}/>}</div>;
}

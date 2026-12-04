"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
// Integration adapter ONLY. No script loads unless the caller supplies an approved
// consent/eligibility signal and explicit deployment configuration. Never rotate.
let scriptPromise: Promise<void> | null = null;
function loadScript(publisher:string) {
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise<void>((resolve,reject)=>{
    const script=document.createElement("script");script.async=true;script.crossOrigin="anonymous";
    script.src=`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(publisher)}`;
    script.onload=()=>resolve();script.onerror=()=>{script.remove();scriptPromise=null;reject(new Error("AdSense unavailable"));};document.head.appendChild(script);
  });return scriptPromise;
}
export default function AdSenseUnit({slot,approvedConsentAndEligibility,fallback}:{slot:string;approvedConsentAndEligibility:boolean;fallback?:ReactNode}) {
  const publisher=process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID??"";
  const allowed=process.env.NEXT_PUBLIC_ADSENSE_ENABLED==="true"&&approvedConsentAndEligibility&&/^ca-pub-\d{16}$/.test(publisher)&&/^\d+$/.test(slot);
  return allowed?<AdSensePlacement key={`${publisher}:${slot}`} publisher={publisher} slot={slot} fallback={fallback}/>:<>{fallback}</>;
}
function AdSensePlacement({publisher,slot,fallback}:{publisher:string;slot:string;fallback?:ReactNode}){
  const element=useRef<HTMLModElement>(null),requested=useRef(false);const [failed,setFailed]=useState(false);
  useEffect(()=>{let disposed=false;let observer:MutationObserver|undefined;void loadScript(publisher).then(()=>{if(disposed||!element.current||requested.current)return;const ins=element.current;observer=new MutationObserver(()=>{if(ins.getAttribute("data-ad-status")==="unfilled")setFailed(true);});observer.observe(ins,{attributes:true,attributeFilter:["data-ad-status"]});requested.current=true;const w=window as Window & {adsbygoogle?:unknown[]};(w.adsbygoogle??=[]).push({});}).catch(()=>{if(!disposed)setFailed(true);});return()=>{disposed=true;observer?.disconnect();};},[publisher]);
  return failed?<>{fallback}</>:<aside aria-label="Advertisement"><ins ref={node=>{element.current=node as HTMLModElement|null;}} className="adsbygoogle" style={{display:"inline-block",width:160,height:600}} data-ad-client={publisher} data-ad-slot={slot}/></aside>;
}

"use client";

import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import { z } from "zod";
import AdvertisingAnalytics from "./AdvertisingAnalytics";
import { uploadAdvertisingArtwork } from "@/lib/advertising/upload";
import { getAdvertisingImage } from "@/lib/advertising/urls";
import { Megaphone, Plus, RefreshCw, Save } from "lucide-react";

const campaignSchema = z.object({
  id: z.string().uuid(), name: z.string(),
  campaign_type: z.enum(["promotion", "sponsorship", "house"]),
  sponsor_name: z.string().nullable(),
  status: z.enum(["draft", "active", "paused", "archived"]),
  starts_at: z.string().nullable(), ends_at: z.string().nullable(),
});
const creativeSchema = z.object({
  id: z.string().uuid(), campaign_id: z.string().uuid(), placement_id: z.string(),
  name: z.string(), eyebrow: z.string().nullable(), heading: z.string(),
  highlighted_heading: z.string().nullable(), description: z.string().nullable(),
  icon: z.string().nullable(), accent_color: z.string(), background_color: z.string(),
  button_label: z.string().nullable(), destination_url: z.string().nullable(),
  position: z.number().int(), enabled: z.boolean(), image_url:z.string().nullable(), image_alt:z.string().nullable(),
});
const settingsSchema = z.object({
  enabled: z.boolean(), carousel_enabled: z.boolean(), carousel_autoplay: z.boolean(),
  carousel_interval_ms: z.number().int().min(5000).max(30000), sidebar_enabled: z.boolean(), analytics_enabled:z.boolean(),
});
const overviewSchema = z.object({
  success: z.literal(true), settings: settingsSchema,
  campaigns: z.array(campaignSchema), creatives: z.array(creativeSchema),
  placements: z.array(z.object({ id: z.string(), name: z.string(), enabled: z.boolean(), width: z.number().nullable(), height: z.number().nullable() })),
  audit: z.array(z.object({ id: z.string(), action: z.string(), target: z.string().nullable(), created_at: z.string() })),
});
type Overview = z.infer<typeof overviewSchema>;
type Campaign = z.infer<typeof campaignSchema>;
type Creative = z.infer<typeof creativeSchema>;
type Settings = z.infer<typeof settingsSchema>;
type Action = "campaign" | "creative" | "placement" | "settings" | "duplicate";
type Save = (action: Action, data: Record<string, unknown>) => Promise<void>;
type Rpc = { rpc: (name: string, args: Record<string, unknown>) => PromiseLike<{ data: unknown; error: unknown }> };

const panel = "rounded-xl border border-border bg-surface p-5 space-y-4";
const field = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground";
const button = "inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-background disabled:opacity-50";
const secondary = "inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm hover:bg-surface-hover disabled:opacity-50";
const icons = ["audio-lines","messages-square","headphones","megaphone","trophy","calendar-days","zap","music","crown","target"];

function dateField(value: string | null | undefined) {
  if (!value) return "";
  const d = new Date(value);
  return Number.isFinite(d.getTime()) ? d.toISOString().slice(0, 16) : "";
}
function utc(value: FormDataEntryValue | null) {
  return value ? new Date(`${String(value)}Z`).toISOString() : null;
}
function str(f: FormData, key: string) { return String(f.get(key) ?? ""); }

export default function AdvertisingDashboard() {
  const [client] = useState(() => createClient() as unknown as Rpc);
  const [data, setData] = useState<Overview | null>(null);
  const [tab, setTab] = useState<"campaigns" | "creatives" | "placements" | "settings" | "audit" | "analytics">("campaigns");
  const [campaign, setCampaign] = useState<Campaign | "new" | null>(null);
  const [creative, setCreative] = useState<Creative | "new" | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  const load = useCallback(async () => {
    const { data: raw, error: rpcError } = await client.rpc("admin_advertising", { p_action: "list", p_data: {} });
    const parsed = overviewSchema.safeParse(raw);
    if (rpcError || !parsed.success) throw new Error("Unable to load advertising. Check the migration and owner permissions.");
    setData(parsed.data);
    setRevision(n => n + 1);
  }, [client]);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      void load().catch(e => {
        if (active) setError(e instanceof Error ? e.message : "Unable to load advertising.");
      });
    }, 0);
    return () => { active = false; window.clearTimeout(timer); };
  }, [load]);

  const [now, setNow] = useState(0);
  useEffect(() => {
    const timer = window.setTimeout(() => setNow(Date.now()), 0);
    return () => window.clearTimeout(timer);
  }, [data]);

  const save: Save = async (action, values) => {
    setBusy(true); setError(""); setNotice("");
    try {
      const { data: raw, error: rpcError } = await client.rpc("admin_advertising", { p_action: action, p_data: values });
      const result = z.object({ success: z.boolean(), error: z.string().optional() }).safeParse(raw);
      if (rpcError || !result.success || !result.data.success) {
        throw new Error(result.success ? result.data.error ?? "Unable to save." : "Unable to save.");
      }
      setNotice("Changes saved.");
      setCampaign(null); setCreative(null);
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to save."); }
    finally { setBusy(false); }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-xl font-semibold">Advertising &amp; Promotions</h2>
          <p className="mt-1 text-sm text-muted">Manage campaigns, creatives and placements.</p></div>
        <button className={secondary} disabled={busy} onClick={() => { setError(""); void load().catch(e => setError(String(e))); }}><RefreshCw size={15}/> Refresh</button>
      </header>
      {error && <p role="alert" className="rounded-lg border border-red-500/30 p-3 text-sm text-red-400">{error}</p>}
      {notice && <p role="status" className="text-sm text-primary">{notice}</p>}
      {!data ? <p className="text-sm text-muted">{error ? "Advertising unavailable." : "Loading advertising…"}</p> : <>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[["Active campaigns",data.campaigns.filter(c=>c.status==="active" && (!c.starts_at || Date.parse(c.starts_at)<=now) && (!c.ends_at || Date.parse(c.ends_at)>now)).length],["Creatives",data.creatives.length],["Placements",data.placements.length]].map(([label,value])=>
            <article key={label} className={panel}><Megaphone size={20} className="text-primary"/><p className="text-xs text-muted">{label}</p><p className="text-2xl font-semibold tabular-nums">{value}</p></article>)}
        </div>
        <nav aria-label="Advertising sections" className="flex flex-wrap gap-2">
          {(["campaigns","creatives","placements","settings","analytics","audit"] as const).map(t=><button key={t} disabled={busy} aria-pressed={tab===t} className={`${secondary} capitalize ${tab===t?"text-primary border-primary/30":""}`} onClick={()=>{setTab(t);setCampaign(null);setCreative(null);}}>{t}</button>)}
        </nav>
        {tab==="campaigns" && <>
          <button className={button} disabled={busy} onClick={()=>setCampaign("new")}><Plus size={16}/> Create campaign</button>
          {campaign && <CampaignForm key={campaign==="new"?"new":campaign.id} value={campaign==="new"?undefined:campaign} save={save} busy={busy} cancel={()=>setCampaign(null)}/>}
          {data.campaigns.map(c=><article key={c.id} className={panel}>
            <div className="flex items-center justify-between gap-3"><div><h3 className="font-semibold">{c.name}</h3><p className="text-xs text-muted">{c.campaign_type} · {data.creatives.filter(x=>x.campaign_id===c.id).length} creatives</p></div><span className="text-xs capitalize text-muted">{c.status}</span></div>
            <p className="text-xs text-muted">{c.starts_at?new Date(c.starts_at).toLocaleString("en-GB"):"No start date"} — {c.ends_at?new Date(c.ends_at).toLocaleString("en-GB"):"No end date"}</p>
            <button className={secondary} disabled={busy} onClick={()=>setCampaign(c)}>Edit campaign</button> <button className={secondary} disabled={busy} onClick={()=>void save("duplicate",{id:c.id})}>Duplicate as draft</button>
          </article>)}
        </>}
        {tab==="creatives" && <>
          <button className={button} disabled={busy||!data.campaigns.length} onClick={()=>setCreative("new")}><Plus size={16}/> Create creative</button>
          {creative && <CreativeForm key={creative==="new"?"new":creative.id} value={creative==="new"?undefined:creative} data={data} save={save} busy={busy} cancel={()=>setCreative(null)}/>}
          {data.creatives.map(c=><article key={c.id} className={panel}><div className="flex justify-between gap-3"><div><h3 className="font-semibold">{c.name}</h3><p className="text-xs text-muted">{data.campaigns.find(x=>x.id===c.campaign_id)?.name} · {c.placement_id} · Position {c.position}</p></div><span className="text-xs text-muted">{c.enabled?"Enabled":"Disabled"}</span></div><p className="text-sm">{c.heading} <span className="text-primary">{c.highlighted_heading}</span></p><button className={secondary} disabled={busy} onClick={()=>setCreative(c)}>Edit creative</button></article>)}
        </>}
        {tab==="placements" && data.placements.map(p=><article key={p.id} className={panel}><div className="flex items-center justify-between gap-4"><div><h3 className="font-semibold">{p.name}</h3><p className="text-xs text-muted">{p.width&&p.height?`${p.width} × ${p.height}`:"Responsive"}</p></div><button className={secondary} disabled={busy} onClick={()=>void save("placement",{id:p.id,enabled:!p.enabled})}>{p.enabled?"Disable":"Enable"}</button></div></article>)}
        {tab==="settings" && <SettingsForm key={revision} value={data.settings} save={save} busy={busy}/>}
        {tab==="analytics" && <AdvertisingAnalytics campaigns={data.campaigns}/>}
        {tab==="audit" && <section className={panel}><h3 className="font-semibold">Recent changes</h3>{!data.audit.length && <p className="text-sm text-muted">No changes recorded.</p>}{data.audit.map(a=><div key={a.id} className="border-t border-border pt-3 text-sm"><p className="capitalize">{a.action} updated</p><p className="break-all text-xs text-muted">{a.target} · {new Date(a.created_at).toLocaleString("en-GB")}</p></div>)}</section>}
      </>}
    </div>
  );
}

function Label({ title, children }: { title: string; children: ReactNode }) {
  return <label className="block space-y-1 text-xs font-medium text-muted"><span>{title}</span>{children}</label>;
}
function CampaignForm({value,save,busy,cancel}:{value?:Campaign;save:Save;busy:boolean;cancel:()=>void}) {
  function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f=new FormData(e.currentTarget);
    void save("campaign",{id:value?.id,name:str(f,"name"),campaign_type:str(f,"campaign_type"),status:str(f,"status"),sponsor_name:str(f,"sponsor_name"),starts_at:utc(f.get("starts_at")),ends_at:utc(f.get("ends_at"))});
  }
  return <form className={panel} onSubmit={submit}>
    <h3 className="font-semibold">{value?"Edit campaign":"New campaign"}</h3>
    <fieldset disabled={busy} className="space-y-3">
      <Label title="Name"><input className={field} name="name" required maxLength={100} defaultValue={value?.name}/></Label>
      <div className="grid gap-3 sm:grid-cols-2">
        <Label title="Type"><select className={field} name="campaign_type" defaultValue={value?.campaign_type??"promotion"}>{["promotion","house","sponsorship"].map(x=><option key={x} value={x}>{x}</option>)}</select></Label>
        <Label title="Status"><select className={field} name="status" defaultValue={value?.status??"draft"}>{["draft","active","paused","archived"].map(x=><option key={x} value={x}>{x}</option>)}</select></Label>
        <Label title="Sponsor (required for sponsorship)"><input className={field} name="sponsor_name" maxLength={100} defaultValue={value?.sponsor_name??""}/></Label>
        <Label title="Start (UTC)"><input className={field} type="datetime-local" name="starts_at" defaultValue={dateField(value?.starts_at)}/></Label>
        <Label title="End (UTC)"><input className={field} type="datetime-local" name="ends_at" defaultValue={dateField(value?.ends_at)}/></Label>
      </div>
      <div className="flex gap-2"><button type="submit" className={button}><Save size={15}/> Save campaign</button><button type="button" className={secondary} onClick={cancel}>Cancel</button></div>
    </fieldset>
  </form>;
}

function CreativeForm({value,data,save,busy,cancel}:{value?:Creative;data:Overview;save:Save;busy:boolean;cancel:()=>void}) {
  const [image,setImage]=useState(value?.image_url??"");
  const [uploading,setUploading]=useState(false);
  const [uploadError,setUploadError]=useState("");
  async function upload(file:File){setUploading(true);setUploadError("");try{setImage(await uploadAdvertisingArtwork(file));}catch(e){setUploadError(e instanceof Error?e.message:"Upload failed");}finally{setUploading(false);}}
  const [preview,setPreview]=useState({heading:value?.heading??"",highlight:value?.highlighted_heading??"",description:value?.description??"",accent:value?.accent_color??"#24e263",background:value?.background_color??"#181d18"});
  function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f=new FormData(e.currentTarget);
    const fields=Object.fromEntries(["campaign_id","placement_id","name","eyebrow","heading","highlighted_heading","description","icon","accent_color","background_color","button_label","destination_url","image_alt"].map(k=>[k,str(f,k)]));
    void save("creative",{id:value?.id,...fields,image_url:image,position:Number(f.get("position")),enabled:f.get("enabled")==="on"});
  }
  return <form className={panel} onSubmit={submit}>
    <h3 className="font-semibold">{value?"Edit creative":"New creative"}</h3>
    <fieldset disabled={busy} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Label title="Campaign"><select className={field} name="campaign_id" required defaultValue={value?.campaign_id}>{data.campaigns.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></Label>
        <Label title="Placement"><select className={field} name="placement_id" defaultValue={value?.placement_id??"home_hero"}>{data.placements.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></Label>
        <Label title="Internal name"><input className={field} name="name" required maxLength={100} defaultValue={value?.name}/></Label>
        <Label title="Eyebrow"><input className={field} name="eyebrow" maxLength={40} defaultValue={value?.eyebrow??""}/></Label>
        <Label title="Heading"><input className={field} name="heading" required maxLength={80} value={preview.heading} onChange={e=>setPreview(p=>({...p,heading:e.target.value}))}/></Label>
        <Label title="Highlighted heading"><input className={field} name="highlighted_heading" maxLength={80} value={preview.highlight} onChange={e=>setPreview(p=>({...p,highlight:e.target.value}))}/></Label>
      </div>
      <Label title="Description"><textarea className={field} name="description" maxLength={300} value={preview.description} onChange={e=>setPreview(p=>({...p,description:e.target.value}))}/></Label>
      <div className="grid gap-3 sm:grid-cols-2">
        <Label title="Icon"><select className={field} name="icon" defaultValue={value?.icon??"audio-lines"}>{icons.map(i=><option key={i} value={i}>{i}</option>)}</select></Label>
        <Label title="Position"><input className={field} name="position" type="number" min={0} max={10000} step={1} required defaultValue={value?.position??0}/></Label>
        <Label title="Accent colour"><input className={field} name="accent_color" type="color" value={preview.accent} onChange={e=>setPreview(p=>({...p,accent:e.target.value}))}/></Label>
        <Label title="Background colour"><input className={field} name="background_color" type="color" value={preview.background} onChange={e=>setPreview(p=>({...p,background:e.target.value}))}/></Label>
        <Label title="Button label"><input className={field} name="button_label" maxLength={40} defaultValue={value?.button_label??""}/></Label>
        <Label title="Destination URL"><input className={field} name="destination_url" maxLength={2048} placeholder="/play or https://example.com" defaultValue={value?.destination_url??""}/></Label>
      </div>
      <label className="flex gap-2 text-sm"><input type="checkbox" name="enabled" defaultChecked={value?.enabled??true}/> Enabled</label>
      <Label title="Artwork (public; PNG, JPEG, WebP, AVIF, max 2 MB)"><input className={field} type="file" accept="image/png,image/jpeg,image/webp,image/avif" disabled={uploading} onChange={e=>{const f=e.target.files?.[0];if(f)void upload(f);}}/></Label>
      {uploading&&<p className="text-xs text-muted">Uploading…</p>}{uploadError&&<p role="alert" className="text-red-400 text-xs">{uploadError}</p>}
      {image&&<div className="space-y-2">{getAdvertisingImage(image)&&<img src={getAdvertisingImage(image)!} alt="Artwork preview" className="max-h-40 object-contain"/>}<button className={secondary} type="button" onClick={()=>setImage("")}>Remove artwork</button></div>}
      <Label title="Artwork alt text"><input className={field} name="image_alt" maxLength={200} defaultValue={value?.image_alt??""}/></Label>
      <p className="text-xs text-muted">Text and colour preview (actual placement layout may differ).</p>
      <div className="rounded-xl border border-border p-5 text-white" style={{backgroundColor:preview.background}}><h4 className="break-words text-xl font-bold">{preview.heading||"Your heading"} <span style={{color:preview.accent}}>{preview.highlight}</span></h4><p className="mt-2 break-words text-sm">{preview.description}</p></div>
      <div className="flex gap-2"><button type="submit" disabled={uploading} className={button}><Save size={15}/> Save creative</button><button type="button" className={secondary} onClick={cancel}>Cancel</button></div>
    </fieldset>
  </form>;
}

function SettingsForm({value,save,busy}:{value:Settings;save:Save;busy:boolean}) {
  function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();const f=new FormData(e.currentTarget);
    void save("settings",{enabled:f.get("enabled")==="on",carousel_enabled:f.get("carousel_enabled")==="on",carousel_autoplay:f.get("carousel_autoplay")==="on",sidebar_enabled:f.get("sidebar_enabled")==="on",analytics_enabled:f.get("analytics_enabled")==="on",carousel_interval_ms:Number(f.get("interval"))*1000});
  }
  return <form className={panel} onSubmit={submit}><h3 className="font-semibold">Global settings</h3><fieldset disabled={busy} className="space-y-4">
    {([["enabled","Enable advertising"],["carousel_enabled","Enable homepage carousel"],["carousel_autoplay","Automatic rotation"],["sidebar_enabled","Enable sidebar advertisements"],["analytics_enabled","Enable aggregate analytics"]] as const).map(([k,label])=><label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" name={k} defaultChecked={value[k]}/>{label}</label>)}
    <Label title="Carousel rotation (seconds)"><input className={field} name="interval" type="number" min={5} max={30} step={1} required defaultValue={value.carousel_interval_ms/1000}/></Label>
    <button className={button} type="submit"><Save size={15}/> Save settings</button>
  </fieldset></form>;
}

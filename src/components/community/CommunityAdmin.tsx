"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, ClipboardList, LoaderCircle, RefreshCw, ShieldCheck } from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { createCommunityApi, type CommunityApi } from "@/lib/community/api";
import type { CommunityAdminData } from "@/types/community-room";
import CommunityModeration, { type ModerationTarget } from "./CommunityModeration";

function createApi(): CommunityApi {
  return createCommunityApi(createClient());
}

function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Unknown date" : date.toLocaleString("en-GB");
}

export default function CommunityAdmin() {
  const api = useMemo(() => createApi(), []);
  const [data, setData] = useState<CommunityAdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [target, setTarget] = useState<ModerationTarget | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await api.admin();
    if (result.success) setData(result);
    else setError(result.error);
    setLoading(false);
  }, [api]);

  useEffect(() => {
    let active = true;
    void api.admin().then((result) => {
      if (!active) return;
      if (result.success) setData(result);
      else setError(result.error);
      setLoading(false);
    });
    return () => { active = false; };
  }, [api]);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <header className="mb-8 flex flex-wrap items-center gap-4">
        <div className="flex size-12 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
          <ShieldCheck size={24} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">Trackd Community</p>
          <h1 className="mt-1 text-2xl font-semibold">Staff administration</h1>
          <p className="mt-1 text-sm text-muted">Review reports, restrictions and AutoMod activity.</p>
        </div>
        <button type="button" onClick={() => void refresh()} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted hover:bg-surface-hover disabled:opacity-50">
          {loading ? <LoaderCircle size={15} className="animate-spin" /> : <RefreshCw size={15} />}
          Refresh
        </button>
      </header>

      {error && (
        <div role="alert" className="mb-5 flex items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 text-sm text-amber-300">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {loading && !data ? (
        <div className="flex min-h-48 items-center justify-center gap-3 text-sm text-muted">
          <LoaderCircle size={18} className="animate-spin" /> Loading staff data…
        </div>
      ) : data ? (
        <div className="space-y-6">
          <section className="grid gap-4 sm:grid-cols-3">
            {[
              ["Open reports", data.reports.filter((item) => item.status === "open").length],
              ["Active restrictions", data.restrictions.length],
              ["Enabled AutoMod words", data.words.filter((item) => item.enabled).length],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-border bg-surface p-4">
                <p className="text-xs text-muted">{label}</p>
                <p className="mt-2 text-2xl font-semibold">{value}</p>
              </div>
            ))}
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-border bg-surface">
              <div className="flex items-center gap-2 border-b border-border px-4 py-3">
                <ClipboardList size={17} className="text-primary" />
                <h2 className="font-semibold">Reports</h2>
              </div>
              <div className="divide-y divide-border">
                {data.reports.length ? data.reports.map((report) => (
                  <article key={report.id} className="space-y-2 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-primary/10 px-2 py-1 text-[10px] font-semibold uppercase text-primary">{report.category.replaceAll("_", " ")}</span>
                        <span className="text-xs text-muted">{report.status}</span>
                      </div>
                      <time className="text-[11px] text-subtle">{dateLabel(report.created_at)}</time>
                    </div>
                    <p className="text-sm leading-relaxed">{report.evidence.content || report.description || "No message text retained."}</p>
                    {report.description && report.evidence.content && <p className="text-xs text-muted">Reporter note: {report.description}</p>}
                    {report.status === "open" && (
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => setTarget({ type: "resolve_report", reportId: report.id })} className="rounded-lg border border-border px-3 py-1.5 text-xs hover:bg-surface-hover">Resolve report</button>
                        {report.evidence.authorId && (
                          <>
                            <button type="button" onClick={() => setTarget({ type: "timeout", userId: report.evidence.authorId!, username: "reported player" })} className="rounded-lg border border-border px-3 py-1.5 text-xs text-amber-300 hover:bg-surface-hover">Timeout</button>
                            <button type="button" onClick={() => setTarget({ type: "ban", userId: report.evidence.authorId!, username: "reported player" })} className="rounded-lg border border-red-500/25 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10">Ban</button>
                          </>
                        )}
                      </div>
                    )}
                  </article>
                )) : <p className="p-4 text-sm text-muted">No reports to review.</p>}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-surface">
              <div className="flex items-center gap-2 border-b border-border px-4 py-3">
                <ShieldCheck size={17} className="text-primary" />
                <h2 className="font-semibold">Restrictions</h2>
              </div>
              <div className="divide-y divide-border">
                {data.restrictions.length ? data.restrictions.map((restriction) => (
                  <article key={restriction.id} className="space-y-2 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium">{restriction.username ? `@${restriction.username}` : restriction.user_id}</p>
                      <span className="rounded bg-red-500/10 px-2 py-1 text-[10px] font-semibold uppercase text-red-400">{restriction.restriction_type}</span>
                    </div>
                    <p className="text-xs text-muted">{restriction.reason}</p>
                    <p className="text-[11px] text-subtle">Issued {dateLabel(restriction.issued_at)}{restriction.expires_at ? ` · Expires ${dateLabel(restriction.expires_at)}` : " · No expiry"}</p>
                    <button type="button" onClick={() => setTarget({ type: "revoke", restrictionId: restriction.id })} className="rounded-lg border border-border px-3 py-1.5 text-xs hover:bg-surface-hover">Revoke restriction</button>
                  </article>
                )) : <p className="p-4 text-sm text-muted">No active restrictions.</p>}
              </div>
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-border bg-surface p-4">
              <h2 className="font-semibold">AutoMod rules</h2>
              {data.rules ? (
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                  {Object.entries(data.rules).map(([key, value]) => <div key={key}><dt className="text-muted">{key.replaceAll("_", " ")}</dt><dd className="mt-0.5 font-medium">{value}</dd></div>)}
                </dl>
              ) : <p className="mt-2 text-sm text-muted">No AutoMod rules were returned.</p>}
              <h3 className="mt-5 text-sm font-medium">Blocked words</h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {data.words.map((word) => <li key={word.id} className={`rounded-md border border-border px-2 py-1 text-xs ${word.enabled ? "" : "opacity-50"}`}>{word.word} · {word.action}</li>)}
                {!data.words.length && <li className="text-sm text-muted">No blocked words configured.</li>}
              </ul>
            </div>

            <div className="rounded-xl border border-border bg-surface">
              <div className="flex items-center gap-2 border-b border-border px-4 py-3">
                <ClipboardList size={17} className="text-primary" />
                <h2 className="font-semibold">Recent staff actions</h2>
              </div>
              <ul className="divide-y divide-border">
                {data.logs.map((entry) => <li key={entry.id} className="flex items-center justify-between gap-3 p-4 text-xs"><span>{entry.action.replaceAll("_", " ")}</span><time className="shrink-0 text-subtle">{dateLabel(entry.created_at)}</time></li>)}
                {!data.logs.length && <li className="p-4 text-sm text-muted">No recent actions.</li>}
              </ul>
            </div>
          </section>
        </div>
      ) : null}

      {target && <CommunityModeration api={api} target={target} onClose={() => setTarget(null)} onSuccess={() => { setTarget(null); void refresh(); }} />}
    </main>
  );
}

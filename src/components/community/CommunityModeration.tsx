"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Flag, LoaderCircle, ShieldAlert, X } from "lucide-react";

import type { CommunityApi } from "@/lib/community/api";
import {
  REPORT_CATEGORIES,
  type ReportCategory,
} from "@/types/community-room";

export type ModerationTarget =
  | { type: "report"; messageId: string }
  | { type: "timeout" | "ban"; userId: string; username: string }
  | { type: "block"; userId: string; username: string }
  | { type: "revoke"; restrictionId: string }
  | { type: "resolve_report"; reportId: string };

interface Props {
  api: CommunityApi;
  target: ModerationTarget;
  onClose: () => void;
  onSuccess: () => void;
}

const DURATIONS = [
  { label: "5 minutes", value: 300 },
  { label: "15 minutes", value: 900 },
  { label: "1 hour", value: 3600 },
  { label: "6 hours", value: 21600 },
  { label: "24 hours", value: 86400 },
  { label: "7 days", value: 604800 },
  { label: "30 days", value: 2592000 },
];

const fieldClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary/50";

function getTitle(target: ModerationTarget) {
  switch (target.type) {
    case "report": return "Report message";
    case "timeout": return `Timeout @${target.username}`;
    case "ban": return `Ban @${target.username}`;
    case "block": return `Block @${target.username}`;
    case "revoke": return "Revoke restriction";
    case "resolve_report": return "Resolve report";
  }
}

export default function CommunityModeration({
  api,
  target,
  onClose,
  onSuccess,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const lock = useRef(false);
  const [reason, setReason] = useState("");
  const [category, setCategory] = useState<ReportCategory>("spam");
  const [duration, setDuration] = useState(3600);
  const [dismissed, setDismissed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (!node.open) node.showModal();
    return () => {
      if (node.open) node.close();
    };
  }, []);

  const title = getTitle(target);
  const isReport = target.type === "report";
  const isRestriction = target.type === "timeout" || target.type === "ban";
  const needsReason = isRestriction || target.type === "revoke" || target.type === "resolve_report";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    if (needsReason && !reason.trim()) {
      setError("Please provide a reason.");
      return;
    }

    let payload: Record<string, unknown>;
    switch (target.type) {
      case "report":
        payload = { messageId: target.messageId, category, reason: reason.trim() };
        break;
      case "timeout":
      case "ban":
        payload = { userId: target.userId, durationSeconds: duration, reason: reason.trim() };
        break;
      case "block":
        payload = { userId: target.userId, reason: reason.trim() };
        break;
      case "revoke":
        payload = { restrictionId: target.restrictionId, reason: reason.trim() };
        break;
      case "resolve_report":
        payload = { reportId: target.reportId, dismissed, reason: reason.trim() };
        break;
    }

    lock.current = true;
    setBusy(true);
    setError(null);
    try {
      const result = await api.command(target.type, payload);
      if (!result.success) {
        setError(result.error);
        return;
      }
      onSuccess();
      onClose();
    } catch {
      setError("Unable to complete this action.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  const Icon = isReport ? Flag : ShieldAlert;

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border border-border bg-surface p-6 text-foreground shadow-2xl backdrop:bg-black/70"
    >
      <form onSubmit={submit}>
        <header className="flex items-center gap-3">
          <Icon size={24} className="text-red-400" />
          <h2 className="flex-1 font-semibold">{title}</h2>
          <button
            type="button"
            aria-label="Close moderation dialog"
            disabled={busy}
            onClick={onClose}
            className="text-muted hover:text-foreground"
          >
            <X size={20} />
          </button>
        </header>

        <div className="mt-6 space-y-4">
          {isReport && (
            <label className="block space-y-2">
              <span className="text-xs text-muted">Report category</span>
              <select
                className={fieldClass}
                value={category}
                onChange={(event) => setCategory(event.target.value as ReportCategory)}
              >
                {REPORT_CATEGORIES.map((item) => (
                  <option key={item} value={item}>{item.replaceAll("_", " ")}</option>
                ))}
              </select>
            </label>
          )}

          {isRestriction && (
            <label className="block space-y-2">
              <span className="text-xs text-muted">Duration</span>
              <select
                className={fieldClass}
                value={duration}
                onChange={(event) => setDuration(Number(event.target.value))}
              >
                {DURATIONS.map((item) => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </select>
            </label>
          )}

          {target.type === "resolve_report" && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={dismissed} onChange={(event) => setDismissed(event.target.checked)} />
              Dismiss report
            </label>
          )}

          <label className="block space-y-2">
            <span className="text-xs text-muted">
              {isReport ? "Additional information (optional)" : "Reason"}
            </span>
            <textarea
              value={reason}
              required={needsReason}
              rows={4}
              maxLength={target.type === "report" || target.type === "resolve_report" ? 2000 : 1000}
              onChange={(event) => setReason(event.target.value)}
              className={fieldClass}
            />
          </label>

          {isReport && <p className="text-xs leading-relaxed text-muted">A copy of the reported message will be retained for staff review.</p>}
          {isRestriction && <p className="text-xs text-muted">This restriction applies to the community, not gameplay.</p>}
          {target.type === "block" && <p className="text-xs text-muted">Messages from this player will be hidden from your community view. You can undo this from your blocked players list.</p>}
          {error && <p role="alert" className="text-xs text-red-400">{error}</p>}
        </div>

        <footer className="mt-6 flex justify-end gap-3">
          <button type="button" disabled={busy} onClick={onClose} className="rounded-lg border border-border px-4 py-2 text-sm text-muted">Cancel</button>
          <button type="submit" disabled={busy || (needsReason && !reason.trim())} className="flex items-center gap-2 rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
            {busy && <LoaderCircle size={15} className="animate-spin" />}
            {isReport ? "Submit report" : "Confirm action"}
          </button>
        </footer>
      </form>
    </dialog>
  );
}

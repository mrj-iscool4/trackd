"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, LoaderCircle, Pin, UserRoundX, X } from "lucide-react";

import type { CommunityApi } from "@/lib/community/api";
import type { BlockedPlayer, InboxItem, RoomMessage } from "@/types/community-room";
import CommunityRichText from "./CommunityRichText";

export type CommunityUtility = "inbox" | "pins" | "blocks";

interface Props {
  api: CommunityApi;
  utility: CommunityUtility;
  channelId: string;
  onClose: () => void;
  onSelectChannel: (channelId: string) => void;
  onChanged: () => void;
}

type UtilityData =
  | { kind: "inbox"; items: InboxItem[] }
  | { kind: "pins"; messages: RoomMessage[] }
  | { kind: "blocks"; players: BlockedPlayer[] };

const title: Record<CommunityUtility, string> = {
  inbox: "Mention inbox",
  pins: "Pinned messages",
  blocks: "Blocked players",
};

export default function CommunityUtilityDialog({
  api,
  utility,
  channelId,
  onClose,
  onSelectChannel,
  onChanged,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [data, setData] = useState<UtilityData | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const node = dialog.current;
    if (node && !node.open) node.showModal();
    return () => { if (node?.open) node.close(); };
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      let result;
      if (utility === "inbox") {
        result = await api.inbox();
        if (!active) return;
        if (result.success) setData({ kind: "inbox", items: result.items });
        else setError(result.error);
      } else if (utility === "pins") {
        result = await api.pins(channelId);
        if (!active) return;
        if (result.success) setData({ kind: "pins", messages: result.messages });
        else setError(result.error);
      } else {
        result = await api.blocks();
        if (!active) return;
        if (result.success) setData({ kind: "blocks", players: result.players });
        else setError(result.error);
      }
      if (active) setLoading(false);
    };
    void load();
    return () => { active = false; };
  }, [api, channelId, utility]);

  async function unblock(player: BlockedPlayer) {
    if (busy) return;
    setBusy(player.id);
    setError(null);
    const result = await api.command("unblock", { userId: player.id });
    if (!result.success) setError(result.error);
    else {
      setData((current) => current?.kind === "blocks"
        ? { kind: "blocks", players: current.players.filter((item) => item.id !== player.id) }
        : current);
      onChanged();
    }
    setBusy(null);
  }

  const Icon = utility === "inbox" ? Bell : utility === "pins" ? Pin : UserRoundX;

  return (
    <dialog
      ref={dialog}
      aria-label={title[utility]}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-2xl border border-border bg-surface p-0 text-foreground shadow-2xl backdrop:bg-black/70"
    >
      <header className="flex items-center gap-3 border-b border-border px-5 py-4">
        <Icon size={19} className="text-primary" />
        <h2 className="flex-1 font-semibold">{title[utility]}</h2>
        <button type="button" aria-label="Close" onClick={onClose} className="rounded-md p-1.5 text-muted hover:bg-surface-hover"><X size={18} /></button>
      </header>

      <div className="max-h-[65dvh] overflow-y-auto p-4">
        {loading && <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted"><LoaderCircle size={16} className="animate-spin" />Loading…</div>}
        {error && <p role="alert" className="mb-3 rounded-lg bg-red-500/10 p-3 text-sm text-red-400">{error}</p>}
        {!loading && data?.kind === "inbox" && (data.items.length ? (
          <ul className="divide-y divide-border">
            {data.items.map((item) => (
              <li key={item.messageId}>
                <button type="button" onClick={() => { onSelectChannel(item.channelId); onClose(); }} className="w-full space-y-1 py-3 text-left hover:bg-surface-hover">
                  <span className="flex items-center gap-2 text-xs"><strong className="text-foreground">{item.authorName}</strong><span className="text-primary">mentioned you in #{item.channelName}</span>{item.unread && <span className="size-1.5 rounded-full bg-primary" />}</span>
                  <time className="block text-[10px] text-subtle">{new Date(item.createdAt).toLocaleString("en-GB")}</time>
                </button>
              </li>
            ))}
          </ul>
        ) : <p className="py-10 text-center text-sm text-muted">No recent mentions.</p>)}
        {!loading && data?.kind === "pins" && (data.messages.length ? (
          <ul className="space-y-3">
            {data.messages.map((message) => (
              <li key={message.id} className="rounded-lg border border-border p-3">
                {message.deleted || !message.content ? <p className="text-sm italic text-muted">Message deleted</p> : <CommunityRichText content={message.content} mentions={message.mentions} />}
                <time className="mt-2 block text-[10px] text-subtle">{new Date(message.createdAt).toLocaleString("en-GB")}</time>
              </li>
            ))}
          </ul>
        ) : <p className="py-10 text-center text-sm text-muted">No pinned messages in this channel.</p>)}
        {!loading && data?.kind === "blocks" && (data.players.length ? (
          <ul className="divide-y divide-border">
            {data.players.map((player) => (
              <li key={player.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{player.displayName}</p><p className="truncate text-xs text-muted">@{player.username}</p></div>
                <button type="button" disabled={busy !== null} onClick={() => void unblock(player)} className="rounded-lg border border-border px-3 py-1.5 text-xs hover:bg-surface-hover disabled:opacity-50">{busy === player.id ? "Updating…" : "Unblock"}</button>
              </li>
            ))}
          </ul>
        ) : <p className="py-10 text-center text-sm text-muted">You haven’t blocked any players.</p>)}
      </div>
    </dialog>
  );
}

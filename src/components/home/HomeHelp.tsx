"use client";

import { useId, useRef } from "react";
import { CircleHelp, Headphones, Search, Zap, X } from "lucide-react";

const steps = [
  { icon: Headphones, title: "Listen", text: "Play a short audio clip of the mystery track." },
  { icon: Search, title: "Guess", text: "Search for the song and submit your answer. Incorrect guesses unlock a longer clip." },
  { icon: Zap, title: "Earn", text: "Identify the track, earn XP and climb the rankings." },
];

export default function HomeHelp() {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className="inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary">
        <CircleHelp size={17} aria-hidden="true" /> How to play
      </button>
      <dialog ref={dialog} aria-labelledby={heading} className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%_-_2rem)] max-w-md overflow-y-auto rounded-xl border border-border bg-surface p-6 text-foreground backdrop:bg-black/70">
        <div className="flex items-center justify-between gap-4">
          <h2 id={heading} className="text-xl font-semibold tracking-tight">How to play</h2>
          <form method="dialog"><button type="submit" aria-label="Close help" className="rounded-md p-2 text-muted hover:bg-surface-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"><X size={20} /></button></form>
        </div>
        <ol className="mt-6 space-y-5">
          {steps.map(({ icon: Icon, title, text }) => <li key={title} className="flex items-start gap-4"><Icon size={22} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" /><div><h3 className="font-semibold">{title}</h3><p className="mt-1 text-sm leading-relaxed text-muted">{text}</p></div></li>)}
        </ol>
        <form method="dialog" className="mt-7"><button type="submit" className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-background hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-primary">Got it</button></form>
      </dialog>
    </>
  );
}

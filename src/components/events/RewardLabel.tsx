import { Zap, Crown, Award, Image, Frame, Palette } from "lucide-react";
import type { Reward } from "@/lib/events/client";
const style={xp:[Zap,"text-amber-400","XP"],title:[Crown,"text-violet-400","Title"],badge:[Award,"text-primary","Badge"],banner:[Image,"text-sky-400","Banner"],frame:[Frame,"text-rose-400","Frame"],theme:[Palette,"text-pink-400","Theme"]} as const;
export default function RewardLabel({reward}:{reward:Reward}){
  const [Icon,color,kind]=style[reward.kind];
  return <div className="flex min-w-0 items-center gap-2.5"><Icon size={18} className={`shrink-0 ${color}`} aria-hidden="true"/><div className="min-w-0"><p className="break-words text-sm font-medium">{reward.name}</p>{reward.kind!=="xp"&&<p className="text-xs text-muted">{kind}</p>}</div></div>;
}

"use client";

import { motion } from "framer-motion";
import { Award, Sparkles } from "lucide-react";

type XPCardProps = {
  xp: number;
  level: number;
  rank: string;
  compact?: boolean;
};

export default function XPCard({ xp, level, rank, compact = false }: XPCardProps) {
  const xpProgress = (xp % 1000) / 10;

  return (
    <div className={`rounded-2xl border border-white/10 bg-white/[0.055] ${compact ? "p-3" : "p-5"} shadow-xl shadow-black/20 backdrop-blur-xl`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400">
            <Award className="h-5 w-5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-black uppercase tracking-wide text-slate-500">XP Progress</p>
            <p className="truncate text-sm font-bold text-white">Level {level} - {rank}</p>
          </div>
        </div>
        {!compact && (
          <div className="flex items-center gap-1 rounded-lg border border-cyan-400/20 bg-cyan-400/10 px-2.5 py-1 text-xs font-black text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            {xp} XP
          </div>
        )}
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${xpProgress}%` }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400"
        />
      </div>
      <div className="mt-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-wide text-slate-500">
        <span>{xp % 1000} / 1000 XP</span>
        <span>{1000 - (xp % 1000)} XP left</span>
      </div>
    </div>
  );
}

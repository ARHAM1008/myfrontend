"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Bookmark, BookmarkCheck, Clock, Flame, Star, TrendingUp, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { getDifficultyColor } from "@/lib/utils";
import type { Challenge } from "@/types";

const DIFFICULTY_STYLES: Record<string, string> = {
  easy:   "bg-emerald-500/15 text-emerald-300 border-emerald-500/25",
  medium: "bg-amber-500/15 text-amber-300 border-amber-500/25",
  hard:   "bg-red-500/15 text-red-300 border-red-500/25",
};
const DIFFICULTY_RIBBON: Record<string, string> = {
  easy:   "bg-emerald-500",
  medium: "bg-amber-500",
  hard:   "bg-red-500",
};

const CATEGORY_ICON: Record<string, string> = {
  database: "🗄️", api: "⚡", microservices: "🔀", realtime: "📡",
  storage: "💾", messaging: "📨", search: "🔍", authentication: "🔐",
};

export default function ChallengeCard({ challenge, index = 0 }: { challenge: Challenge; index?: number }) {
  const ref   = useRef<HTMLDivElement>(null);
  const [tiltStyle, setTilt] = useState<React.CSSProperties>({});
  const [shine, setShine]    = useState<React.CSSProperties>({});
  const [bookmarked, setBookmarked] = useState(false);
  const diff = (challenge.difficulty ?? "medium").toLowerCase();

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r  = el.getBoundingClientRect();
    const x  = (e.clientX - r.left) / r.width  - 0.5;
    const y  = (e.clientY - r.top)  / r.height - 0.5;
    setTilt({ transform: `perspective(600px) rotateY(${x*10}deg) rotateX(${-y*10}deg) scale(1.015)`, transition: "transform 0.08s linear" });
    setShine({ background: `radial-gradient(circle at ${e.clientX-r.left}px ${e.clientY-r.top}px, rgba(255,255,255,.09) 0%, transparent 55%)` });
  };
  const onLeave = () => {
    setTilt({ transform: "perspective(600px) rotateY(0) rotateX(0) scale(1)", transition: "transform .35s ease" });
    setShine({});
  };

  const icon = CATEGORY_ICON[challenge.category?.toLowerCase()] ?? "🏗️";
  const xpReward = diff === "easy" ? 100 : diff === "medium" ? 200 : 350;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: .35, delay: index * 0.06, ease:[.25,.1,.25,1] }}
      style={tiltStyle}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="group relative flex flex-col rounded-2xl border border-white/[0.07] bg-white/[0.03] overflow-hidden"
    >
      {/* Difficulty ribbon */}
      <div className={cn("absolute right-0 top-0 h-full w-1 rounded-l", DIFFICULTY_RIBBON[diff] ?? "bg-slate-500")} />

      {/* Shine overlay */}
      <div className="pointer-events-none absolute inset-0 rounded-2xl z-10" style={shine} />

      {/* Trending badge */}
      {index < 2 && (
        <div className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-500/25 px-2 py-0.5 text-[9px] font-black text-amber-300 z-20">
          <TrendingUp className="h-2.5 w-2.5" /> Trending
        </div>
      )}

      <div className="flex flex-col gap-4 p-5 flex-1">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3">
          <motion.div
            whileHover={{ scale:1.12, rotate:5 }}
            transition={{ type:"spring", stiffness:400, damping:15 }}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-2xl"
          >
            {icon}
          </motion.div>
          <div className="flex items-center gap-2">
            {/* XP badge with pop animation */}
            <motion.div
              whileHover={{ scale:1.1 }}
              className="flex items-center gap-1 rounded-full bg-indigo-500/15 border border-indigo-500/20 px-2 py-0.5 text-[10px] font-black text-indigo-300"
            >
              <Zap className="h-2.5 w-2.5" />
              +{xpReward}
            </motion.div>
            {/* Bookmark */}
            <button
              onClick={() => setBookmarked(v => !v)}
              aria-label={bookmarked ? "Remove bookmark" : "Bookmark challenge"}
              className="text-slate-600 hover:text-amber-400 transition-colors"
            >
              {bookmarked
                ? <BookmarkCheck className="h-4 w-4 text-amber-400" />
                : <Bookmark className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Title + description */}
        <div className="flex-1">
          <h3 className="mb-1.5 text-sm font-black text-white leading-snug group-hover:text-cyan-200 transition-colors line-clamp-2">
            {challenge.title}
          </h3>
          <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">{challenge.description}</p>
        </div>

        {/* Tags */}
        {challenge.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {challenge.tags.slice(0,3).map(tag => (
              <span key={tag} className="rounded-md border border-white/[0.07] bg-white/[0.04] px-2 py-0.5 text-[9px] font-semibold text-slate-500">
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Meta row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={cn("rounded-md border px-2 py-0.5 text-[9px] font-black capitalize", DIFFICULTY_STYLES[diff] ?? "bg-slate-500/15 text-slate-300 border-slate-500/25")}>
              {challenge.difficulty}
            </span>
            {challenge.estimated_time && (
              <span className="flex items-center gap-1 text-[10px] text-slate-600">
                <Clock className="h-3 w-3" /> {challenge.estimated_time}m
              </span>
            )}
          </div>

          <Link href={`/interview/${challenge.id}`}
            data-cursor="Start"
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500/80 to-cyan-500/80 px-3 py-1.5 text-[11px] font-black text-white opacity-0 group-hover:opacity-100 transition-all hover:from-indigo-500 hover:to-cyan-500 shadow-lg shadow-cyan-500/20"
          >
            Start <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Clock, Server, Sparkles } from "lucide-react";
import { getDifficultyColor } from "@/lib/utils";
import type { Challenge } from "@/types";

type ChallengeCardProps = {
  challenge: Challenge;
  index?: number;
};

const progressByDifficulty: Record<string, string> = {
  easy: "w-2/5",
  medium: "w-3/5",
  hard: "w-4/5",
};

const xpByDifficulty: Record<string, number> = {
  easy: 150,
  medium: 250,
  hard: 400,
};

export default function ChallengeCard({ challenge, index = 0 }: ChallengeCardProps) {
  const difficulty = challenge.difficulty.toLowerCase();
  const progressClass = progressByDifficulty[difficulty] ?? "w-1/2";
  const xpReward = xpByDifficulty[difficulty] ?? 200;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
      whileHover={{ y: -6, scale: 1.015 }}
      className="h-full"
    >
      <Link
        href={`/interview/${challenge.id}`}
        className="group relative flex h-full min-h-[270px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.055] p-6 shadow-2xl shadow-black/20 backdrop-blur-2xl transition-all duration-300 hover:border-cyan-300/35 hover:shadow-cyan-500/10"
      >
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent opacity-70" />
        <div className="absolute right-4 top-4 h-24 w-24 rounded-full bg-cyan-400/10 blur-3xl transition-opacity duration-300 group-hover:opacity-80" />

        <div className="relative flex items-start justify-between gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-gradient-to-br from-cyan-400/15 to-indigo-500/15">
            <Server className="h-6 w-6 text-cyan-300" />
          </div>
          <span className={`badge ${getDifficultyColor(challenge.difficulty)}`}>
            {challenge.difficulty}
          </span>
        </div>

        <div className="relative mt-5 min-w-0 flex-1">
          <h3 className="line-clamp-2 text-lg font-black leading-tight text-white transition-colors group-hover:text-cyan-200">
            {challenge.title}
          </h3>
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-400">
            {challenge.description}
          </p>
        </div>

        <div className="relative mt-5 space-y-4">
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className={`h-full rounded-full bg-gradient-to-r from-cyan-400 to-indigo-400 ${progressClass}`} />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(challenge.tags ?? []).slice(0, 4).map((tag) => (
              <span key={tag} className="rounded-lg border border-white/10 bg-white/[0.055] px-2 py-1 text-[11px] font-semibold text-slate-400">
                {tag}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-white/10 pt-4">
            <div className="flex items-center gap-3 text-xs font-bold text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                {xpReward} XP
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-amber-300" />
                {challenge.estimated_time}m
              </span>
            </div>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.055] text-cyan-300 transition-all duration-300 group-hover:border-cyan-300/40 group-hover:bg-cyan-300/10">
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

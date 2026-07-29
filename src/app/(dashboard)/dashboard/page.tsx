"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Award, BarChart3, BookOpen, Clock, Sparkles, SquareTerminal, Target, Trophy, Zap } from "lucide-react";
import ChallengeCard from "@/components/ChallengeCard";
import StatsCard from "@/components/StatsCard";
import XPCard from "@/components/XPCard";
import { analyticsService } from "@/services/analyticsService";
import { challengeService } from "@/services/challengeService";
import { useGamification, getRandomQuote } from "@/context/GamificationContext";
import type { Challenge, DashboardData } from "@/types";

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.42 } },
};

const stagger = { visible: { transition: { staggerChildren: 0.06 } } };

export default function DashboardPage() {
  const [dbData, setDbData] = useState<DashboardData | null>(null);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [quote] = useState(() => getRandomQuote());
  const { xp, level, rank, streak, missions } = useGamification();

  useEffect(() => {
    Promise.all([
      analyticsService.getDashboard().catch(() => null),
      challengeService.getAll({}).catch(() => ({ challenges: [] })),
    ])
      .then(([dashboard, challengeResponse]) => {
        setDbData(dashboard);
        setChallenges(challengeResponse.challenges ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  const stats = dbData?.stats;
  const featured = challenges[0];
  const visibleChallenges = challenges.slice(0, 6);
  const categories = useMemo(() => {
    const names = Array.from(new Set(challenges.map((challenge) => challenge.category).filter(Boolean)));
    return names.slice(0, 5);
  }, [challenges]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="skeleton h-64 rounded-3xl" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => <div key={item} className="skeleton h-72 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-8 pb-10">
      <motion.section variants={fadeUp} className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.055] p-6 shadow-2xl shadow-black/25 backdrop-blur-2xl md:p-8">
        <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 h-44 w-44 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs font-black uppercase tracking-wide text-cyan-200">
              <Sparkles className="h-3.5 w-3.5" />
              Academy Core Online
            </div>
            <h1 className="text-3xl font-black tracking-tight text-white md:text-5xl">Build sharper system design instincts.</h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-400 md:text-base">{quote}</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Link href="/compiler" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-cyan-300/20 bg-cyan-300/10 px-5 text-sm font-black text-cyan-100 transition hover:border-cyan-300/40 hover:bg-cyan-300/15">
              <SquareTerminal className="h-4 w-4" />
              Open Compiler
            </Link>
            <Link href="/challenges" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-5 text-sm font-black text-white shadow-lg shadow-cyan-500/20 transition hover:scale-[1.02]">
              Start Challenge
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </motion.section>

      <motion.section variants={fadeUp} className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard label="Current Level" value={`Lvl ${level}`} detail={rank} icon={Award} accent="from-indigo-500 to-cyan-400" />
        <StatsCard label="Active XP" value={`${xp} XP`} detail={`${1000 - (xp % 1000)} XP to level up`} icon={Sparkles} accent="from-cyan-400 to-sky-500" />
        <StatsCard label="3-Day Streak" value={`${streak} Days`} detail="Keep the multiplier alive" icon={Zap} accent="from-amber-400 to-rose-500" />
        <StatsCard label="Reviews" value={`${stats?.completed_challenges ?? 0}/${stats?.total_challenges ?? 0}`} detail={`Avg score ${stats?.average_score ? Math.round(stats.average_score) : 0}%`} icon={Target} accent="from-emerald-400 to-teal-500" />
      </motion.section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.7fr)]">
        <motion.section variants={fadeUp} className="rounded-3xl border border-white/10 bg-white/[0.045] p-6 shadow-2xl shadow-black/20 backdrop-blur-2xl">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-wide text-cyan-300">Featured Challenge</p>
              <h2 className="mt-1 text-2xl font-black text-white">Recommended next practice</h2>
            </div>
            <BookOpen className="h-6 w-6 text-cyan-300" />
          </div>
          {featured ? <ChallengeCard challenge={featured} /> : <EmptyState title="No challenges loaded" detail="Start the backend or seed challenges to populate this area." />}
        </motion.section>

        <motion.aside variants={fadeUp} className="space-y-6">
          <XPCard xp={xp} level={level} rank={rank} />
          <div className="rounded-3xl border border-white/10 bg-white/[0.045] p-6 shadow-2xl shadow-black/20 backdrop-blur-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-white">Missions</h2>
              <Trophy className="h-5 w-5 text-amber-300" />
            </div>
            <div className="mt-4 space-y-3">
              {missions.slice(0, 3).map((mission) => (
                <div key={mission.id} className="rounded-2xl border border-white/10 bg-white/[0.045] p-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-bold text-white">{mission.title}</p>
                    <span className="rounded-lg bg-emerald-400/10 px-2 py-1 text-[10px] font-black text-emerald-300">+{mission.xpReward}</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">{mission.current} / {mission.target} complete</p>
                </div>
              ))}
            </div>
          </div>
        </motion.aside>
      </div>

      <motion.section variants={fadeUp} className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-wide text-cyan-300">Challenge Categories</p>
            <h2 className="mt-1 text-2xl font-black text-white">Practice by system area</h2>
          </div>
          <Link href="/challenges" className="inline-flex items-center gap-2 text-sm font-bold text-cyan-300 hover:text-cyan-200">
            View library <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {(categories.length ? categories : ["Databases", "Caching", "Scale", "Security", "Queues"]).map((category) => (
            <div key={category} className="rounded-2xl border border-white/10 bg-white/[0.045] p-4 shadow-xl shadow-black/10 backdrop-blur-xl transition hover:-translate-y-1 hover:border-cyan-300/30">
              <p className="text-sm font-black text-white">{category}</p>
              <p className="mt-2 text-xs text-slate-500">Focused interview drills</p>
            </div>
          ))}
        </div>
      </motion.section>

      <motion.section variants={fadeUp} className="space-y-4">
        <div>
          <p className="text-xs font-black uppercase tracking-wide text-cyan-300">Challenge Grid</p>
          <h2 className="mt-1 text-2xl font-black text-white">Continue building</h2>
        </div>
        {visibleChallenges.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {visibleChallenges.map((challenge, index) => <ChallengeCard key={challenge.id} challenge={challenge} index={index} />)}
          </div>
        ) : (
          <EmptyState title="No challenges available" detail="The grid is ready and will fill as soon as challenge data is available." />
        )}
      </motion.section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <motion.section variants={fadeUp} className="rounded-3xl border border-white/10 bg-white/[0.045] p-6 shadow-2xl shadow-black/20 backdrop-blur-2xl">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-black text-white">Recent Activity</h2>
            <Clock className="h-5 w-5 text-slate-400" />
          </div>
          {dbData?.recent_interviews?.length ? (
            <div className="space-y-3">
              {dbData.recent_interviews.slice(0, 4).map((interview) => (
                <Link key={interview.id} href={`/feedback/${interview.id}`} className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.045] p-4 transition hover:border-cyan-300/25 hover:bg-white/[0.07]">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-black text-white">{interview.challenge_title}</p>
                    <p className="mt-1 text-xs text-slate-500">{interview.difficulty}</p>
                  </div>
                  <span className="text-sm font-black text-cyan-300">{Math.round(interview.overall_score)}%</span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState title="No recent reviews" detail="Completed interviews will appear here." />
          )}
        </motion.section>

        <motion.section variants={fadeUp} className="rounded-3xl border border-white/10 bg-white/[0.045] p-6 shadow-2xl shadow-black/20 backdrop-blur-2xl">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-black text-white">Statistics</h2>
            <BarChart3 className="h-5 w-5 text-cyan-300" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <MiniStat label="Total interviews" value={String(stats?.total_interviews ?? 0)} />
            <MiniStat label="Average score" value={`${stats?.average_score ? Math.round(stats.average_score) : 0}%`} />
            <MiniStat label="Challenges done" value={String(stats?.completed_challenges ?? 0)} />
            <MiniStat label="Current rank" value={rank.split(" ")[0]} />
          </div>
        </motion.section>
      </div>
    </motion.div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-black text-white">{value}</p>
    </div>
  );
}

function EmptyState({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.025] p-8 text-center">
      <p className="font-black text-white">{title}</p>
      <p className="mt-2 text-sm text-slate-500">{detail}</p>
    </div>
  );
}




"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import {
  ArrowRight, Award, BarChart3, BookOpen, Brain, Calendar,
  Clock, Code2, Cpu, Flame, Lightbulb, Rocket, Sparkles,
  SquareTerminal, Star, Target, Trophy, Zap, TrendingUp,
  MessageSquare, Activity, ChevronRight, GitBranch,
} from "lucide-react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";
import ChallengeCard from "@/components/ChallengeCard";
import { Badge, EmptyState, Skeleton } from "@/components/ui";
import { analyticsService } from "@/services/analyticsService";
import { challengeService } from "@/services/challengeService";
import { useGamification, getRandomQuote } from "@/context/GamificationContext";
import { fadeUp, staggerContainer, slideRight, scaleIn } from "@/animations/variants";
import type { Challenge, DashboardData } from "@/types";
import { cn } from "@/lib/utils";

// ─── Animated Counter ───────────────────────────────────────────────────────
function AnimatedCounter({ value, duration = 1200 }: { value: number; duration?: number }) {
  const [current, setCurrent] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const steps = 40;
    const increment = value / steps;
    let count = 0;
    const timer = setInterval(() => {
      count += increment;
      if (count >= value) { setCurrent(value); clearInterval(timer); }
      else setCurrent(Math.floor(count));
    }, duration / steps);
    return () => clearInterval(timer);
  }, [inView, value, duration]);

  return <span ref={ref}>{current.toLocaleString()}</span>;
}

// ─── Streak Calendar ────────────────────────────────────────────────────────
function StreakCalendar({ streak }: { streak: number }) {
  const days = Array.from({ length: 35 }, (_, i) => ({
    active: i >= 35 - streak && i < 35,
    today: i === 34,
  }));
  return (
    <div className="grid grid-cols-7 gap-1">
      {days.map((d, i) => (
        <div
          key={i}
          className={cn(
            "h-5 w-5 rounded-sm transition-all",
            d.active
              ? "bg-gradient-to-br from-amber-400 to-orange-500 shadow-sm shadow-amber-500/30"
              : "bg-white/5",
            d.today && "ring-2 ring-amber-400/60",
          )}
        />
      ))}
    </div>
  );
}

// ─── Skill Radar ────────────────────────────────────────────────────────────
const RADAR_DATA = [
  { skill: "System Design", value: 75 },
  { skill: "Algorithms",    value: 60 },
  { skill: "Databases",     value: 80 },
  { skill: "Security",      value: 55 },
  { skill: "Scalability",   value: 70 },
  { skill: "API Design",    value: 65 },
];

// ─── Quick Actions ───────────────────────────────────────────────────────────
const QUICK_ACTIONS = [
  { label: "New Challenge",  href: "/challenges",    icon: BookOpen,       gradient: "from-blue-500 to-cyan-500" },
  { label: "AI Chat",        href: "/chat",          icon: MessageSquare,  gradient: "from-purple-500 to-pink-500" },
  { label: "Compiler",       href: "/compiler",      icon: SquareTerminal, gradient: "from-emerald-500 to-teal-500" },
  { label: "Analytics",      href: "/analytics",     icon: BarChart3,      gradient: "from-amber-500 to-orange-500" },
  { label: "AI Agent",       href: "/chat?mode=agent", icon: Brain,         gradient: "from-indigo-500 to-purple-500" },
  { label: "Interview",      href: "/interview",     icon: Target,         gradient: "from-rose-500 to-red-500" },
];

// ─── Main Dashboard Page ────────────────────────────────────────────────────
export default function DashboardPage() {
  const [dbData, setDbData] = useState<DashboardData | null>(null);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [quote] = useState(() => getRandomQuote());
  const { xp, level, rank, streak, badges, missions, achievements } = useGamification();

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
  const visibleChallenges = challenges.slice(0, 6);
  const xpToNext = 1000 - (xp % 1000);
  const xpPercent = ((xp % 1000) / 1000) * 100;

  const activityData = useMemo(() => {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    return days.map((day, i) => ({
      day,
      value: dbData?.weekly_activity?.[i]?.count ?? Math.floor(Math.random() * 5),
    }));
  }, [dbData]);

  if (loading) {
    return (
      <div className="space-y-6 pb-10">
        <Skeleton className="h-48 rounded-3xl" />
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <Skeleton className="h-64 rounded-2xl col-span-2" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="space-y-6 pb-12">

      {/* ── Hero Welcome Banner ── */}
      <motion.section
        variants={fadeUp}
        className="relative overflow-hidden rounded-3xl border border-white/8 bg-gradient-to-br from-[#0d1235]/90 via-[#0a0f28]/90 to-[#050816]/90 p-6 shadow-2xl shadow-black/30 backdrop-blur-2xl md:p-8"
      >
        {/* Decorative orbs */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-10 left-1/4 h-44 w-44 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="pointer-events-none absolute right-1/3 bottom-0 h-32 w-32 rounded-full bg-purple-500/8 blur-2xl" />

        <div className="relative flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-cyan-300">
              <Sparkles className="h-3.5 w-3.5 animate-pulse" />
              CodeMentor AI Platform
            </div>
            <h1 className="text-3xl font-black tracking-tight text-white md:text-4xl xl:text-5xl">
              Build Sharper{" "}
              <span className="gradient-text-cyber">System Design</span>{" "}
              Instincts.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-400 md:text-base">{quote}</p>
            {/* XP Progress Bar */}
            <div className="mt-5 max-w-xs">
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-400">Level {level} → {level + 1}</span>
                <span className="text-cyan-300">{xpToNext} XP to go</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${xpPercent}%` }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/compiler"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-cyan-300/20 bg-cyan-300/8 px-5 text-sm font-bold text-cyan-100 transition-all hover:border-cyan-300/40 hover:bg-cyan-300/15 hover:shadow-lg hover:shadow-cyan-500/10"
            >
              <SquareTerminal className="h-4 w-4" />
              Compiler
            </Link>
            <Link
              href="/chat"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-purple-300/20 bg-purple-300/8 px-5 text-sm font-bold text-purple-100 transition-all hover:border-purple-300/40 hover:bg-purple-300/15"
            >
              <Brain className="h-4 w-4" />
              AI Chat
            </Link>
            <Link
              href="/challenges"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-5 text-sm font-black text-white shadow-lg shadow-cyan-500/20 transition-all hover:scale-[1.03] hover:shadow-cyan-500/35"
            >
              Start Challenge
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </motion.section>

      {/* ── Stats Grid ── */}
      <motion.section variants={fadeUp} className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          {
            label: "Current Level", icon: Award,
            value: level, suffix: "", color: "text-indigo-300",
            gradient: "from-indigo-500/15 to-cyan-500/10",
            border: "border-indigo-500/20",
            glow: "rgba(99,102,241,0.25)",
            detail: rank,
          },
          {
            label: "Total XP", icon: Sparkles,
            value: xp, suffix: " XP", color: "text-cyan-300",
            gradient: "from-cyan-500/15 to-sky-500/10",
            border: "border-cyan-500/20",
            glow: "rgba(6,182,212,0.25)",
            detail: `${xpToNext} XP to next level`,
          },
          {
            label: "Daily Streak", icon: Flame,
            value: streak, suffix: "d", color: "text-amber-300",
            gradient: "from-amber-500/15 to-orange-500/10",
            border: "border-amber-500/20",
            glow: "rgba(245,158,11,0.25)",
            detail: "Keep your streak alive!",
          },
          {
            label: "Challenges Done", icon: Target,
            value: stats?.completed_challenges ?? 0, suffix: "", color: "text-emerald-300",
            gradient: "from-emerald-500/15 to-teal-500/10",
            border: "border-emerald-500/20",
            glow: "rgba(16,185,129,0.25)",
            detail: `of ${stats?.total_challenges ?? 0} total`,
          },
        ].map(({ label, icon: Icon, value, suffix, color, gradient, border, glow, detail }) => (
          <motion.div
            key={label}
            whileHover={{ y: -4, scale: 1.02 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className={cn(
              "relative overflow-hidden rounded-2xl border bg-gradient-to-br p-5",
              gradient, border
            )}
            style={{ boxShadow: `0 4px 24px ${glow}15` }}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</p>
                <p className={cn("mt-2 text-3xl font-black", color)}>
                  <AnimatedCounter value={typeof value === "number" ? value : 0} />
                  <span className="text-lg">{suffix}</span>
                </p>
                <p className="mt-1 text-xs text-slate-500">{detail}</p>
              </div>
              <div className={cn("rounded-xl p-2.5", `bg-gradient-to-br ${gradient}`)}>
                <Icon className={cn("h-5 w-5", color)} />
              </div>
            </div>
          </motion.div>
        ))}
      </motion.section>

      {/* ── Quick Actions ── */}
      <motion.section variants={fadeUp} className="space-y-3">
        <h2 className="text-xs font-black uppercase tracking-widest text-slate-500">Quick Actions</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {QUICK_ACTIONS.map(({ label, href, icon: Icon, gradient }) => (
            <Link
              key={label}
              href={href}
              className="group flex flex-col items-center gap-2 rounded-2xl border border-white/5 bg-white/[0.03] p-4 text-center transition-all hover:border-white/10 hover:bg-white/[0.07] hover:shadow-lg"
            >
              <div className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br",
                gradient,
                "shadow-lg transition-transform group-hover:scale-110"
              )}>
                <Icon className="h-5 w-5 text-white" />
              </div>
              <span className="text-xs font-semibold text-slate-400 group-hover:text-white">{label}</span>
            </Link>
          ))}
        </div>
      </motion.section>

      {/* ── Streak + Activity + Skill Radar ── */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Daily Streak */}
        <motion.div variants={slideRight} className="rounded-2xl border border-white/8 bg-white/[0.03] p-5 backdrop-blur-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-amber-400" />
              <h2 className="text-sm font-black text-white">Daily Streak</h2>
            </div>
            <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-black text-amber-300">
              {streak} Days 🔥
            </span>
          </div>
          <StreakCalendar streak={streak} />
          <p className="mt-3 text-xs text-slate-500">Keep coding daily to maintain your streak multiplier</p>
        </motion.div>

        {/* Weekly Activity */}
        <motion.div variants={fadeUp} className="rounded-2xl border border-white/8 bg-white/[0.03] p-5 backdrop-blur-sm xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-cyan-400" />
              <h2 className="text-sm font-black text-white">Weekly Activity</h2>
            </div>
            <Badge variant="info" size="sm">This week</Badge>
          </div>
          <ResponsiveContainer width="100%" height={120}>
            <AreaChart data={activityData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="actGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#06B6D4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "#0F172A", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px", fontSize: "12px" }}
                labelStyle={{ color: "#94a3b8" }}
                itemStyle={{ color: "#06B6D4" }}
              />
              <Area type="monotone" dataKey="value" stroke="#06B6D4" strokeWidth={2} fill="url(#actGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* ── Skill Radar + Achievements + Missions ── */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Skill Radar */}
        <motion.div variants={scaleIn} className="rounded-2xl border border-white/8 bg-white/[0.03] p-5 backdrop-blur-sm">
          <div className="mb-3 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-purple-400" />
            <h2 className="text-sm font-black text-white">Skill Radar</h2>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={RADAR_DATA} cx="50%" cy="50%" outerRadius="70%">
              <PolarGrid stroke="rgba(255,255,255,0.06)" />
              <PolarAngleAxis dataKey="skill" tick={{ fontSize: 9, fill: "#64748b" }} />
              <Radar dataKey="value" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Achievements */}
        <motion.div variants={fadeUp} className="rounded-2xl border border-white/8 bg-white/[0.03] p-5 backdrop-blur-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-400" />
              <h2 className="text-sm font-black text-white">Achievements</h2>
            </div>
            <span className="text-xs text-slate-500">{achievements.filter(a => a.unlocked).length}/{achievements.length}</span>
          </div>
          <div className="space-y-2">
            {achievements.slice(0, 4).map((ach) => (
              <div key={ach.id} className={cn(
                "flex items-center gap-3 rounded-xl border p-3 transition-all",
                ach.unlocked
                  ? "border-amber-500/20 bg-amber-500/5"
                  : "border-white/5 bg-white/[0.02] opacity-50"
              )}>
                <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg text-base",
                  ach.unlocked ? "bg-amber-500/20" : "bg-white/5"
                )}>
                  {ach.unlocked ? "🏆" : "🔒"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-white">{ach.title}</p>
                  <p className="truncate text-[10px] text-slate-500">{ach.description}</p>
                </div>
                {ach.unlocked && <Badge variant="warning" size="sm">+{ach.xpReward}</Badge>}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Missions */}
        <motion.div variants={fadeUp} className="rounded-2xl border border-white/8 bg-white/[0.03] p-5 backdrop-blur-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Rocket className="h-5 w-5 text-blue-400" />
              <h2 className="text-sm font-black text-white">Missions</h2>
            </div>
          </div>
          <div className="space-y-3">
            {missions.slice(0, 3).map((mission) => {
              const pct = Math.min(100, (mission.current / mission.target) * 100);
              return (
                <div key={mission.id} className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-bold text-white leading-tight">{mission.title}</p>
                    <Badge variant={mission.completed ? "success" : "warning"} size="sm">
                      +{mission.xpReward} XP
                    </Badge>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 1, delay: 0.3 }}
                    />
                  </div>
                  <p className="mt-1 text-[10px] text-slate-500">
                    {mission.current}/{mission.target} · {mission.type}
                  </p>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* ── Challenge Grid ── */}
      <motion.section variants={fadeUp} className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-cyan-400">Challenge Grid</p>
            <h2 className="mt-1 text-xl font-black text-white">Continue Building</h2>
          </div>
          <Link
            href="/challenges"
            className="flex items-center gap-1.5 text-xs font-bold text-cyan-300 transition-colors hover:text-cyan-200"
          >
            View all <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {visibleChallenges.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visibleChallenges.map((challenge, index) => (
              <ChallengeCard key={challenge.id} challenge={challenge} index={index} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No challenges available"
            description="The grid will fill as soon as challenge data is available."
          />
        )}
      </motion.section>

      {/* ── Recent Activity + Statistics ── */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Recent Interviews */}
        <motion.div variants={slideRight} className="rounded-2xl border border-white/8 bg-white/[0.03] p-5 backdrop-blur-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-slate-400" />
              <h2 className="text-sm font-black text-white">Recent Interviews</h2>
            </div>
          </div>
          {dbData?.recent_interviews?.length ? (
            <div className="space-y-2">
              {dbData.recent_interviews.slice(0, 5).map((interview) => (
                <Link
                  key={interview.id}
                  href={`/feedback/${interview.id}`}
                  className="flex items-center justify-between gap-4 rounded-xl border border-white/5 bg-white/[0.03] p-3 transition-all hover:border-cyan-400/20 hover:bg-white/[0.06]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/15">
                      <Code2 className="h-4 w-4 text-indigo-300" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-white">{interview.challenge_title}</p>
                      <p className="text-[10px] text-slate-500">{interview.difficulty}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="info" size="sm">{Math.round(interview.overall_score)}%</Badge>
                    <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState title="No recent interviews" description="Completed interviews will appear here." />
          )}
        </motion.div>

        {/* Statistics */}
        <motion.div variants={fadeUp} className="rounded-2xl border border-white/8 bg-white/[0.03] p-5 backdrop-blur-sm">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-cyan-400" />
            <h2 className="text-sm font-black text-white">Statistics</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Total Interviews", value: stats?.total_interviews ?? 0, icon: GitBranch, color: "text-blue-300" },
              { label: "Avg Score",        value: stats?.average_score ? Math.round(stats.average_score) : 0, icon: Star,     color: "text-amber-300", suffix: "%" },
              { label: "Challenges Done",  value: stats?.completed_challenges ?? 0, icon: Trophy,    color: "text-emerald-300" },
              { label: "Rank Tier",        value: 0, rankStr: rank.split(" ")[0], icon: Award,    color: "text-purple-300" },
            ].map(({ label, value, icon: Icon, color, suffix, rankStr }) => (
              <div key={label} className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-4">
                <Icon className={cn("h-4 w-4", color)} />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
                  <p className={cn("text-xl font-black", color)}>
                    {rankStr ?? (
                      <>
                        <AnimatedCounter value={value} />
                        {suffix}
                      </>
                    )}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* ── Trending Problems / AI Tips ── */}
      <motion.section variants={fadeUp} className="rounded-2xl border border-white/8 bg-white/[0.03] p-5 backdrop-blur-sm">
        <div className="mb-4 flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-amber-400" />
          <h2 className="text-sm font-black text-white">AI Suggestions for You</h2>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { title: "System Design: URL Shortener", tag: "Recommended", icon: "🔗" },
            { title: "Database Sharding Patterns",   tag: "Weak Area",    icon: "🗄️" },
            { title: "API Rate Limiting Design",      tag: "New",          icon: "⚡" },
          ].map(({ title, tag, icon }) => (
            <div
              key={title}
              className="group flex cursor-pointer items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-3 transition-all hover:border-cyan-400/20 hover:bg-white/[0.06]"
            >
              <span className="text-2xl">{icon}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-white group-hover:text-cyan-200">{title}</p>
                <p className="text-[10px] text-slate-500">{tag}</p>
              </div>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-600 group-hover:text-cyan-400" />
            </div>
          ))}
        </div>
      </motion.section>

    </motion.div>
  );
}

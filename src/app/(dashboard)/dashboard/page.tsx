"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  TrendingUp, Award, Target, BookOpen, ArrowRight,
  Clock, ChevronRight, Zap, Trophy, ShieldAlert, Sparkles, Calendar, CheckCircle
} from "lucide-react";
import {
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, Radar, BarChart, Bar, XAxis, YAxis, Tooltip,
  LineChart, Line, CartesianGrid, PieChart, Pie, Cell
} from "recharts";
import { analyticsService } from "@/services/analyticsService";
import { useGamification, getRandomQuote } from "@/context/GamificationContext";
import { getLevelIcon, getDifficultyColor } from "@/lib/utils";
import type { DashboardData } from "@/types";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const stagger = { visible: { transition: { staggerChildren: 0.06 } } };

export default function DashboardPage() {
  const [dbData, setDbData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [quote, setQuote] = useState("");

  const { xp, level, rank, streak, missions, badges, achievements, completeMission } = useGamification();

  useEffect(() => {
    setQuote(getRandomQuote());
    analyticsService.getDashboard()
      .then(setDbData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="skeleton h-40 rounded-3xl w-full" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="skeleton h-80 rounded-2xl lg:col-span-2" />
          <div className="skeleton h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  const stats = dbData?.stats;

  // Custom colors for charts
  const CHART_COLORS = ["#6366F1", "#8B5CF6", "#06B6D4", "#22C55E", "#F59E0B"];

  // Mock Language/Stack data for visual wow factor
  const techData = [
    { name: "PostgreSQL", value: 40 },
    { name: "Redis", value: 25 },
    { name: "Kafka", value: 15 },
    { name: "Microservices", value: 20 },
  ];

  // Learning heatmap configuration (7 days x 15 weeks mockup grid)
  const heatmapWeeks = Array.from({ length: 18 }, (_, w) => 
    Array.from({ length: 7 }, (_, d) => {
      const activeSeed = Math.random();
      let colorClass = "bg-white/5 border border-white/5";
      if (activeSeed > 0.85) colorClass = "bg-[#22C55E]/40 border border-[#22C55E]/10";
      else if (activeSeed > 0.65) colorClass = "bg-[#8B5CF6]/50 border border-[#8B5CF6]/10";
      else if (activeSeed > 0.45) colorClass = "bg-[#6366F1]/55 border border-[#6366F1]/10";
      return { val: activeSeed, color: colorClass };
    })
  );

  // Leaderboard mock data
  const leaderboardPreview = [
    { rank: 1, name: "alex_staff_eng", score: 96, level: "Lvl 12", color: "text-amber-400" },
    { rank: 2, name: "sophia_cyber", score: 91, level: "Lvl 9", color: "text-slate-300" },
    { rank: 3, name: "code_runner_88", score: 89, level: "Lvl 8", color: "text-amber-600" },
  ];

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6 font-sans">
      {/* Redesigned Cyberpunk Welcome Banner */}
      <motion.div
        variants={fadeUp}
        className="glass-card-static p-6 md:p-8 rounded-3xl border border-indigo-500/20 relative overflow-hidden bg-gradient-to-r from-[#0b0f24]/90 via-[#050816] to-[#0d1b2e]/90 shadow-2xl shadow-indigo-500/5"
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-widest text-cyan-400">Academy Core</span>
              <span className="px-2 py-0.5 rounded-full bg-cyan-400/15 border border-cyan-400/20 text-[10px] font-bold text-cyan-400">ONLINE</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight">
              Welcome Cadet, <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400">Arch Architect</span>
            </h1>
            <p className="text-xs md:text-sm text-slate-400 max-w-2xl italic">
              &ldquo;{quote}&rdquo;
            </p>
          </div>
          <Link href="/challenges" className="btn-gradient text-sm !py-3 !px-6 rounded-xl group shrink-0">
            Start Challenge <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </motion.div>

      {/* Gamification Core Stats */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Level & Rank", value: `Lvl ${level}`, sub: rank, icon: Award, color: "from-indigo-500 to-purple-500", glow: "shadow-indigo-500/15" },
          { label: "Active XP Points", value: `${xp} XP`, sub: `${1000 - (xp % 1000)} XP to level up`, icon: Sparkles, color: "from-cyan-500 to-blue-500", glow: "shadow-cyan-500/15" },
          { label: "Consistency Streak", value: `${streak} Days`, sub: "Keep coding to earn bonus", icon: Zap, color: "from-amber-500 to-orange-500", glow: "shadow-orange-500/15" },
          { label: "Interviews Reviewed", value: `${stats?.completed_challenges ?? 0}/${stats?.total_challenges ?? 0}`, sub: `Avg Score: ${stats?.average_score ? Math.round(stats.average_score) : 0}%`, icon: Target, color: "from-emerald-500 to-teal-500", glow: "shadow-emerald-500/15" },
        ].map((card) => (
          <div key={card.label} className="glass-card stat-card p-6 border border-white/5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{card.label}</p>
                <p className="text-3xl font-black text-white">{card.value}</p>
                <p className="text-[10px] text-slate-400 mt-1.5 font-semibold">{card.sub}</p>
              </div>
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-lg ${card.glow}`}>
                <card.icon className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Main Grid: Charts & Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left/Middle Columns: Charts & Logs */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Charts layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Skill Overview Radar Chart */}
            <motion.div variants={fadeUp} className="glass-card-static p-6 border border-white/5 shadow-xl">
              <h3 className="text-base font-bold mb-4 tracking-tight text-slate-300">Skill Radar Index</h3>
              {dbData?.skill_scores && dbData.skill_scores.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <RadarChart data={dbData.skill_scores}>
                    <PolarGrid stroke="rgba(255,255,255,0.06)" />
                    <PolarAngleAxis dataKey="category" tick={{ fill: "#94a3b8", fontSize: 9, fontWeight: 700 }} />
                    <PolarRadiusAxis tick={false} axisLine={false} domain={[0, 100]} />
                    <Radar name="Index" dataKey="score" stroke="#6366F1" fill="#6366F1" fillOpacity={0.25} strokeWidth={2} />
                  </RadarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[260px] flex items-center justify-center text-slate-500 text-sm">
                  Complete design challenges to log skills.
                </div>
              )}
            </motion.div>

            {/* Score History Line Chart */}
            <motion.div variants={fadeUp} className="glass-card-static p-6 border border-white/5 shadow-xl">
              <h3 className="text-base font-bold mb-4 tracking-tight text-slate-300">Performance Trend</h3>
              {dbData?.score_history && dbData.score_history.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={dbData.score_history}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="index" tick={{ fill: "#64748b", fontSize: 10 }} label={{ value: "Interviews", position: "insideBottom", offset: -5, fill: "#64748b", fontSize: 10 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: "#64748b", fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{ background: "#0a0d1a", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px", color: "#fff", fontSize: 11 }}
                    />
                    <Line type="monotone" dataKey="score" stroke="#06B6D4" strokeWidth={3} dot={{ fill: "#06B6D4", r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[260px] flex items-center justify-center text-slate-500 text-sm">
                  Logs appear after design reviews.
                </div>
              )}
            </motion.div>
          </div>

          {/* Activity Heatmap Grid */}
          <motion.div variants={fadeUp} className="glass-card-static p-6 border border-white/5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-300 flex items-center gap-1.5">
                <Calendar className="w-4.5 h-4.5 text-indigo-400" />
                <span>Learning Heatmap</span>
              </h3>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Active Calendar Year</span>
            </div>
            
            <div className="overflow-x-auto">
              <div className="flex gap-1.5 min-w-[450px] py-1 justify-between">
                {heatmapWeeks.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-1.5">
                    {week.map((day, dIdx) => (
                      <div
                        key={dIdx}
                        className={`w-3 h-3 rounded-sm transition-all duration-300 hover:scale-125 ${day.color}`}
                        title="Simulated design event"
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-4">
              <span>Less</span>
              <div className="flex gap-1">
                <div className="w-2.5 h-2.5 rounded bg-white/5" />
                <div className="w-2.5 h-2.5 rounded bg-[#6366F1]/55" />
                <div className="w-2.5 h-2.5 rounded bg-[#8B5CF6]/50" />
                <div className="w-2.5 h-2.5 rounded bg-[#22C55E]/40" />
              </div>
              <span>More</span>
            </div>
          </motion.div>

          {/* Recent Submissions list */}
          <motion.div variants={fadeUp} className="glass-card-static p-6 border border-white/5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-300">Recent Architecture Reviews</h3>
              <Link href="/history" className="text-xs text-cyan-400 font-bold hover:text-cyan-300 flex items-center gap-1">
                View History <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {dbData?.recent_interviews && dbData.recent_interviews.length > 0 ? (
              <div className="space-y-3">
                {dbData.recent_interviews.slice(0, 3).map((interview) => (
                  <Link
                    key={interview.id}
                    href={`/feedback/${interview.id}`}
                    className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:border-indigo-500/20 hover:bg-white/[0.08] transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 flex items-center justify-center">
                        <BookOpen className="w-5 h-5 text-indigo-400" />
                      </div>
                      <div>
                        <p className="font-bold text-sm text-white group-hover:text-cyan-400 transition-colors">{interview.challenge_title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-[10px] uppercase font-black px-2 py-0.5 rounded-full border ${getDifficultyColor(interview.difficulty)}`}>
                            {interview.difficulty}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-extrabold text-white text-base">{Math.round(interview.overall_score)}%</p>
                        <p className="text-[10px] text-slate-500 font-semibold uppercase">Grade</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-white transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center border border-dashed border-white/5 rounded-2xl text-slate-500 text-sm">
                No submissions reviewed yet. Let&apos;s start designing!
              </div>
            )}
          </motion.div>
        </div>

        {/* Right Column: Gamification Widgets & Leaderboard */}
        <div className="space-y-6">
          
          {/* Mission Board */}
          <motion.div variants={fadeUp} className="glass-card-static p-6 border border-white/5 bg-[#0b0f24]/50">
            <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                <span>Mission Center</span>
              </h3>
              <span className="text-[10px] text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full font-black">BONUS XP</span>
            </div>

            <div className="space-y-4">
              {missions.map((mission) => {
                const percentage = Math.min(100, Math.round((mission.current / mission.target) * 100));
                return (
                  <div key={mission.id} className="space-y-2 p-3 rounded-xl bg-[#050816]/70 border border-white/5">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-black uppercase text-indigo-400 bg-indigo-400/10 px-1.5 py-0.5 rounded">
                          {mission.type}
                        </span>
                        <h4 className="font-bold text-xs text-white mt-1.5">{mission.title}</h4>
                      </div>
                      {mission.completed ? (
                        <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                      ) : (
                        <button
                          onClick={() => completeMission(mission.id)}
                          className="text-[10px] font-extrabold text-cyan-400 hover:text-white px-2 py-1 rounded-md border border-cyan-400/20 bg-cyan-400/5 hover:bg-cyan-500/20 transition-all shrink-0"
                        >
                          Claim
                        </button>
                      )}
                    </div>
                    
                    {/* Progress Slider */}
                    <div className="space-y-1 pt-1">
                      <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-cyan-400 to-indigo-500" style={{ width: `${percentage}%` }} />
                      </div>
                      <div className="flex justify-between text-[9px] text-slate-500 font-bold uppercase">
                        <span>{mission.current} / {mission.target}</span>
                        <span className="text-emerald-400">+{mission.xpReward} XP</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Badges Tray */}
          <motion.div variants={fadeUp} className="glass-card-static p-6 border border-white/5">
            <h3 className="text-base font-bold text-slate-300 mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-400" />
              <span>Academy Badges</span>
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {badges.slice(0, 6).map((badge) => (
                <div
                  key={badge.id}
                  className="p-3 rounded-xl border border-white/5 bg-[#050816]/50 flex flex-col items-center justify-center text-center relative group cursor-help"
                  title={`${badge.title}: ${badge.description}`}
                >
                  <span className="text-3xl">{badge.icon}</span>
                  <span className="text-[9px] text-slate-400 font-bold truncate w-full mt-1.5">{badge.title}</span>
                  
                  {/* Tooltip on hover */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-40 p-2 rounded bg-black/90 border border-white/10 text-[9px] leading-relaxed text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-2xl">
                    <p className="font-extrabold text-white text-xs">{badge.title}</p>
                    <p className="mt-0.5">{badge.description}</p>
                    <p className="text-[8px] uppercase tracking-wider text-indigo-400 mt-1 font-bold">Tier: {badge.tier}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Leaderboard Preview */}
          <motion.div variants={fadeUp} className="glass-card-static p-6 border border-white/5 bg-[#0a0d1a]/20">
            <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
              <h3 className="text-base font-bold text-slate-300 flex items-center gap-2">
                <Trophy className="w-4.5 h-4.5 text-cyan-400" />
                <span>Leaderboard Ranks</span>
              </h3>
              <span className="text-[10px] text-cyan-400 font-black">TOP CADETS</span>
            </div>
            
            <div className="space-y-3">
              {leaderboardPreview.map((user) => (
                <div key={user.rank} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="flex items-center gap-3">
                    <span className={`font-black text-sm w-4 text-center ${user.color}`}>#{user.rank}</span>
                    <div>
                      <p className="font-bold text-xs text-white">{user.name}</p>
                      <p className="text-[9px] text-slate-500 font-semibold uppercase">{user.level}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-xs text-cyan-400">{user.score}% Score</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

        </div>
      </div>
    </motion.div>
  );
}

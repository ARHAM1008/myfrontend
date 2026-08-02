"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Award, Target, Trophy, BarChart2 } from "lucide-react";
import {
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, Radar, LineChart, Line, CartesianGrid,
  XAxis, YAxis, Tooltip
} from "recharts";
import { Card, CardHeader, Badge, Skeleton, EmptyState } from "@/components/ui";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { analyticsService } from "@/services/analyticsService";
import { getScoreColor } from "@/lib/utils";
import { fadeUp, staggerContainer } from "@/animations/variants";
import type { LeaderboardEntry } from "@/types";

export default function AnalyticsPage() {
  const triggerMilestoneConfetti = async () => {
    try {
      const { default: confetti } = await import("canvas-confetti");
      confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 }, colors: ["#3b82f6","#06b6d4","#8b5cf6","#f59e0b"] });
    } catch {}
  };

  const [progress, setProgress] = useState<{
    score_trend: { score: number; date: string; index: number }[];
    category_progress: { category: string; score: number }[];
    improvement_rate: number;
    strongest_area: string;
    weakest_area: string;
  } | null>(null);
  const [leaderboard, setLeaderboard] = useState<{
    entries: LeaderboardEntry[];
    user_rank: number | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsService.getProgress(),
      analyticsService.getLeaderboard(),
    ])
      .then(([p, l]) => {
        setProgress(p);
        setLeaderboard(l);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="space-y-6 font-sans pb-16">
      {/* Header */}
      <motion.div variants={fadeUp} className="flex justify-between items-center border-b border-white/5 pb-4">
        <div>
          <h1 className="text-3xl font-black">Performance Analytics</h1>
          <p className="text-sm text-slate-400 mt-1">Deep dive into your structural grading trend and leaderboard status</p>
        </div>
        <div className="w-10 h-10 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-center">
          <BarChart2 className="w-5 h-5 text-indigo-400" />
        </div>
      </motion.div>

      {/* Summary Cards */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6">
          <div className="flex items-start gap-4">
            <div className={`p-3 rounded-xl bg-white/5 border border-white/5 ${(progress?.improvement_rate ?? 0) >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
              {(progress?.improvement_rate ?? 0) >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Improvement Rate</span>
              <p className={`text-2xl font-black ${(progress?.improvement_rate ?? 0) >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                  {(progress?.improvement_rate ?? 0) >= 0 ? "+" : ""}
                  <AnimatedCounter value={Math.abs(Math.round(progress?.improvement_rate ?? 0))} suffix="%" />
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-cyan-400">
              <Award className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Strongest Domain</span>
              <p className="text-xl font-black text-cyan-400 truncate max-w-[180px]">
                {progress?.strongest_area || "—"}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-amber-500">
              <Target className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Focus Required</span>
              <p className="text-xl font-black text-amber-500 truncate max-w-[180px]">
                {progress?.weakest_area || "—"}
              </p>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div variants={fadeUp}>
          <Card className="p-6 h-full">
            <h3 className="text-base font-bold text-slate-300 mb-4">Score Progression</h3>
            {progress?.score_trend && progress.score_trend.length > 0 ? (
              <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ duration:.6, delay:.2 }}>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={progress.score_trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="index" tick={{ fill: "#64748b", fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: "#64748b", fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: "#0a0d1a", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px", color: "#fff", fontSize: 11 }} />
                  <Line type="monotone" dataKey="score" stroke="#6366F1" strokeWidth={3} dot={{ fill: "#6366F1", r: 4 }} activeDot={{ r:6, fill:"#06b6d4" }} />
                </LineChart>
              </ResponsiveContainer>
              </motion.div>
            ) : (
              <div className="h-[300px] flex items-center justify-center">
                <EmptyState title="No data yet" description="Logs appear after design reviews." size="sm" />
              </div>
            )}
          </Card>
        </motion.div>

        <motion.div variants={fadeUp}>
          <Card className="p-6 h-full">
            <h3 className="text-base font-bold text-slate-300 mb-4">Domain Strength Breakdown</h3>
            {progress?.category_progress && progress.category_progress.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={progress.category_progress}>
                  <PolarGrid stroke="rgba(255,255,255,0.06)" />
                  <PolarAngleAxis dataKey="category" tick={{ fill: "#cbd5e1", fontSize: 9, fontWeight: 700 }} />
                  <PolarRadiusAxis tick={false} axisLine={false} domain={[0, 100]} />
                  <Radar name="Index" dataKey="score" stroke="#06B6D4" fill="#06B6D4" fillOpacity={0.2} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center">
                <EmptyState title="No data yet" description="Skills indicators appear after design reviews." size="sm" />
              </div>
            )}
          </Card>
        </motion.div>
      </div>

      {/* Global Leaderboard Table */}
      <motion.div variants={fadeUp}>
        <Card className="p-6">
          <CardHeader>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span>Global Leaderboard Ranking</span>
            </h3>
            {leaderboard?.user_rank && (
              <Badge variant="info" size="md">Your Position: #{leaderboard.user_rank}</Badge>
            )}
          </CardHeader>

          {leaderboard?.entries && leaderboard.entries.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-sans text-sm">
                <thead>
                  <tr className="border-b border-white/5 text-slate-500 text-xs font-bold uppercase tracking-wider">
                    <th className="py-3 px-4">Rank</th>
                    <th className="py-3 px-4">Username</th>
                    <th className="py-3 px-4">Level</th>
                    <th className="py-3 px-4 text-right">Average Rating</th>
                    <th className="py-3 px-4 text-right">Interviews Completed</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.entries.map((entry) => {
                    const isTopThree = entry.rank <= 3;
                    const rankIcons = ["🥇", "🥈", "🥉"];
                    return (
                      <tr key={entry.rank} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                        <td className="py-3.5 px-4">
                          <span className={`font-black text-sm ${isTopThree ? "text-amber-400" : "text-slate-500"}`}>
                            {isTopThree ? rankIcons[entry.rank - 1] : `#${entry.rank}`}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-200">{entry.user_name}</td>
                        <td className="py-3.5 px-4">
                          <Badge variant="default" size="sm">{entry.level}</Badge>
                        </td>
                        <td className={`py-3.5 px-4 text-right font-black ${getScoreColor(entry.average_score)}`}>
                          {Math.round(entry.average_score)}%
                        </td>
                        <td className="py-3.5 px-4 text-right font-semibold text-slate-400">{entry.total_interviews}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState title="No standings" description="No leaderboard standings loaded." />
          )}
        </Card>
      </motion.div>
    </motion.div>
  );
}
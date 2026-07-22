"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Users, BookOpen, BarChart3, Trash2, Shield
} from "lucide-react";
import api from "@/services/api";
import { authService } from "@/services/authService";
import { getScoreColor } from "@/lib/utils";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};
const stagger = { visible: { transition: { staggerChildren: 0.08 } } };

interface AdminStats {
  total_users: number;
  total_interviews: number;
  total_challenges: number;
  average_score: number;
  top_challenges: { title: string; count: number }[];
}

interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
  skill_level: string;
  created_at: string;
  total_interviews: number;
  average_score: number;
}

export default function AdminPage() {
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"overview" | "users">("overview");

  useEffect(() => {
    const user = authService.getStoredUser();
    if (!user || user.role !== "admin") {
      router.push("/dashboard");
      return;
    }

    Promise.all([
      api.get("/admin/analytics"),
      api.get("/admin/users"),
    ])
      .then(([statsRes, usersRes]) => {
        setStats(statsRes.data);
        setUsers(usersRes.data.users);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [router]);

  const handleDeleteUser = async (userId: number) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-10 w-48 rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  const statCards = [
    { label: "Total Users", value: stats?.total_users ?? 0, icon: Users, gradient: "from-blue-500 to-cyan-500" },
    { label: "Total Interviews", value: stats?.total_interviews ?? 0, icon: BarChart3, gradient: "from-purple-500 to-pink-500" },
    { label: "Challenges", value: stats?.total_challenges ?? 0, icon: BookOpen, gradient: "from-emerald-500 to-teal-500" },
    { label: "Avg Score", value: `${Math.round(stats?.average_score ?? 0)}%`, icon: Shield, gradient: "from-amber-500 to-orange-500" },
  ];

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
      <motion.div variants={fadeUp}>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Shield className="w-8 h-8 text-blue-400" /> Admin Dashboard
        </h1>
        <p className="text-slate-400 mt-1">Platform management and analytics</p>
      </motion.div>

      {/* Stats */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="glass-card-static stat-card p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-400 mb-1">{card.label}</p>
                <p className="text-3xl font-bold">{card.value}</p>
              </div>
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center`}>
                <card.icon className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Tabs */}
      <motion.div variants={fadeUp} className="flex gap-2">
        <button
          onClick={() => setTab("overview")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
            tab === "overview" ? "border-blue-500/50 bg-blue-500/20 text-blue-400" : "border-white/10 bg-white/5 text-slate-400"
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setTab("users")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
            tab === "users" ? "border-blue-500/50 bg-blue-500/20 text-blue-400" : "border-white/10 bg-white/5 text-slate-400"
          }`}
        >
          Users ({users.length})
        </button>
      </motion.div>

      {/* Tab Content */}
      {tab === "overview" && (
        <motion.div variants={fadeUp} className="glass-card-static p-6">
          <h3 className="text-lg font-semibold mb-4">Top Challenges</h3>
          {stats?.top_challenges && stats.top_challenges.length > 0 ? (
            <div className="space-y-3">
              {stats.top_challenges.map((ch, i) => (
                <div key={ch.title} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center text-sm font-bold text-blue-400">
                      {i + 1}
                    </span>
                    <span className="font-medium text-sm">{ch.title}</span>
                  </div>
                  <span className="text-sm text-slate-400">{ch.count} interviews</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500 text-center py-8">No data yet</p>
          )}
        </motion.div>
      )}

      {tab === "users" && (
        <motion.div variants={fadeUp} className="glass-card-static overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left text-xs text-slate-500 font-medium py-3 px-4">Name</th>
                  <th className="text-left text-xs text-slate-500 font-medium py-3 px-4">Email</th>
                  <th className="text-left text-xs text-slate-500 font-medium py-3 px-4">Role</th>
                  <th className="text-left text-xs text-slate-500 font-medium py-3 px-4">Level</th>
                  <th className="text-right text-xs text-slate-500 font-medium py-3 px-4">Interviews</th>
                  <th className="text-right text-xs text-slate-500 font-medium py-3 px-4">Avg Score</th>
                  <th className="text-right text-xs text-slate-500 font-medium py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-3 px-4 font-medium text-sm">{user.name}</td>
                    <td className="py-3 px-4 text-sm text-slate-400">{user.email}</td>
                    <td className="py-3 px-4">
                      <span className={`text-xs px-2 py-1 rounded-md ${
                        user.role === "admin" ? "bg-blue-500/20 text-blue-400" : "bg-white/5 text-slate-400"
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-400 capitalize">{user.skill_level}</td>
                    <td className="py-3 px-4 text-right text-sm text-slate-400">{user.total_interviews}</td>
                    <td className={`py-3 px-4 text-right text-sm font-bold ${getScoreColor(user.average_score)}`}>
                      {user.average_score > 0 ? `${Math.round(user.average_score)}%` : "—"}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {user.role !== "admin" && (
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="p-2 rounded-lg hover:bg-red-500/10 text-slate-500 hover:text-red-400 transition-colors"
                          aria-label={`Delete user ${user.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

import api from "./api";
import type { DashboardData, LeaderboardEntry } from "@/types";

export const analyticsService = {
  async getDashboard(): Promise<DashboardData> {
    const { data } = await api.get<DashboardData>("/analytics/dashboard");
    return data;
  },

  async getProgress(): Promise<{
    score_trend: { score: number; date: string; index: number }[];
    category_progress: { category: string; score: number }[];
    improvement_rate: number;
    strongest_area: string;
    weakest_area: string;
  }> {
    const { data } = await api.get("/analytics/progress");
    return data;
  },

  async getLeaderboard(): Promise<{
    entries: LeaderboardEntry[];
    user_rank: number | null;
  }> {
    const { data } = await api.get("/analytics/leaderboard");
    return data;
  },
};

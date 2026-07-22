"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  tier: "bronze" | "silver" | "gold" | "platinum";
}

export interface Mission {
  id: string;
  title: string;
  type: "daily" | "weekly" | "monthly";
  target: number;
  current: number;
  xpReward: number;
  completed: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: string;
  unlocked: boolean;
  xpReward: number;
}

export interface XPEvent {
  id: string;
  amount: number;
  reason: string;
}

interface GamificationContextType {
  xp: number;
  level: number;
  rank: string;
  streak: number;
  weeklyStreak: number;
  monthlyStreak: number;
  badges: Badge[];
  missions: Mission[];
  achievements: Achievement[];
  xpHistory: number[];
  xpEvents: XPEvent[];
  addXP: (amount: number, reason: string) => void;
  completeMission: (id: string) => void;
  unlockBadge: (id: string) => void;
  resetGamification: () => void;
}

const GamificationContext = createContext<GamificationContextType | undefined>(undefined);

const INITIAL_BADGES: Badge[] = [
  { id: "b1", title: "Beginner", description: "Completed your first system design review", icon: "🥉", tier: "bronze" },
  { id: "b2", title: "Intermediate", description: "Reached Level 5 in coding architecture", icon: "🥈", tier: "silver" },
  { id: "b3", title: "Expert", description: "Reached Level 10 and maintained a 7-day streak", icon: "🥇", tier: "gold" },
  { id: "b4", title: "Algorithm Master", description: "Solved 10 algorithm complexity reviews", icon: "🏆", tier: "platinum" },
  { id: "b5", title: "7 Day Streak", description: "Coded 7 days in a row without missing a beat", icon: "🔥", tier: "gold" },
  { id: "b6", title: "Speed Coder", description: "Completed an architecture challenge in under 15 minutes", icon: "⚡", tier: "silver" },
  { id: "b7", title: "Clean Code", description: "Scored 90%+ in cost and security segments", icon: "💎", tier: "platinum" },
  { id: "b8", title: "AI Explorer", description: "Asked the AI Mentor 5 follow-up queries", icon: "🚀", tier: "bronze" },
  { id: "b9", title: "Problem Solver", description: "Cleared 5 hard design scenarios", icon: "🧠", tier: "gold" },
];

const INITIAL_MISSIONS: Mission[] = [
  { id: "m1", title: "Solve a design challenge", type: "daily", target: 1, current: 0, xpReward: 150, completed: false },
  { id: "m2", title: "Interact with AI mentor once", type: "daily", target: 1, current: 0, xpReward: 50, completed: false },
  { id: "m3", title: "Practice for 60 minutes", type: "weekly", target: 60, current: 20, xpReward: 500, completed: false },
  { id: "m4", title: "Maintain streak for 5 days", type: "weekly", target: 5, current: 3, xpReward: 400, completed: false },
  { id: "m5", title: "Complete 8 challenges", type: "monthly", target: 8, current: 2, xpReward: 1200, completed: false },
];

const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: "a1", title: "First Ascent", description: "Create an account and sign in", category: "General", unlocked: true, xpReward: 100 },
  { id: "a2", title: "Arch-Architect", description: "Design a microservice based pattern", category: "Design", unlocked: false, xpReward: 250 },
  { id: "a3", title: "Infinite Flame", description: "Maintain a 14-day streak", category: "Consistency", unlocked: false, xpReward: 500 },
  { id: "a4", title: "Database Guru", description: "Achieve 95%+ in DB selection category", category: "Database", unlocked: false, xpReward: 300 },
];

const QUOTES = [
  "Design is not just what it looks like and feels like. Design is how it works.",
  "Simple things should be simple, complex things should be possible.",
  "First, solve the problem. Then, write the code.",
  "Make it work, make it right, make it fast.",
  "Scale is about handling growth without redesigning everything.",
];

export function getRandomQuote(): string {
  const index = Math.floor(Math.random() * QUOTES.length);
  return QUOTES[index];
}

export const GamificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [xp, setXp] = useState<number>(0);
  const [streak, setStreak] = useState<number>(3); // Default streak to make dashboard feel alive
  const [weeklyStreak, setWeeklyStreak] = useState<number>(1);
  const [monthlyStreak, setMonthlyStreak] = useState<number>(1);
  const [badges, setBadges] = useState<Badge[]>(INITIAL_BADGES);
  const [missions, setMissions] = useState<Mission[]>(INITIAL_MISSIONS);
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);
  const [xpEvents, setXpEvents] = useState<XPEvent[]>([]);

  // Load from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedXp = localStorage.getItem("cm_xp");
      const savedStreak = localStorage.getItem("cm_streak");
      const savedWeekly = localStorage.getItem("cm_weekly_streak");
      const savedMonthly = localStorage.getItem("cm_monthly_streak");
      const savedBadges = localStorage.getItem("cm_badges");
      const savedMissions = localStorage.getItem("cm_missions");
      const savedAchievements = localStorage.getItem("cm_achievements");

      if (savedXp) setXp(parseInt(savedXp, 10));
      if (savedStreak) setStreak(parseInt(savedStreak, 10));
      if (savedWeekly) setWeeklyStreak(parseInt(savedWeekly, 10));
      if (savedMonthly) setMonthlyStreak(parseInt(savedMonthly, 10));
      if (savedBadges) setBadges(JSON.parse(savedBadges));
      if (savedMissions) setMissions(JSON.parse(savedMissions));
      if (savedAchievements) setAchievements(JSON.parse(savedAchievements));
    }
  }, []);

  // Save to localStorage
  const saveState = (newXp: number, newStreak: number, newWeekly: number, newMonthly: number, newBadges: Badge[], newMissions: Mission[], newAch: Achievement[]) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("cm_xp", newXp.toString());
      localStorage.setItem("cm_streak", newStreak.toString());
      localStorage.setItem("cm_weekly_streak", newWeekly.toString());
      localStorage.setItem("cm_monthly_streak", newMonthly.toString());
      localStorage.setItem("cm_badges", JSON.stringify(newBadges));
      localStorage.setItem("cm_missions", JSON.stringify(newMissions));
      localStorage.setItem("cm_achievements", JSON.stringify(newAch));
    }
  };

  const level = Math.floor(xp / 1000) + 1;

  // Rank determination
  let rank = "Bronze Cadet";
  if (level >= 10) rank = "Grandmaster Architect";
  else if (level >= 8) rank = "Diamond System Designer";
  else if (level >= 6) rank = "Platinum Engineer";
  else if (level >= 4) rank = "Gold Coder";
  else if (level >= 2) rank = "Silver Dev";

  const addXP = async (amount: number, reason: string) => {
    const nextXp = xp + amount;
    setXp(nextXp);

    // Add XP Event for floating popup
    const eventId = Math.random().toString(36).substring(2, 9);
    setXpEvents((prev) => [...prev, { id: eventId, amount, reason }]);
    setTimeout(() => {
      setXpEvents((prev) => prev.filter((ev) => ev.id !== eventId));
    }, 3000);

    // Trigger Canvas Confetti
    try {
      const confettiLib = await import("canvas-confetti");
      confettiLib.default({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.8 },
        colors: ["#6366F1", "#8B5CF6", "#06B6D4"],
      });
    } catch (e) {
      console.warn("Confetti failed to trigger", e);
    }

    // Check level up
    const nextLevel = Math.floor(nextXp / 1000) + 1;
    const currentLevel = Math.floor(xp / 1000) + 1;
    if (nextLevel > currentLevel) {
      // Trigger level-up special confetti
      try {
        const confettiLib = await import("canvas-confetti");
        confettiLib.default({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
          colors: ["#FFD700", "#FF8C00", "#6366F1"],
        });
      } catch (e) {
        console.warn(e);
      }
    }

    // Automatically trigger mission progression
    const updatedMissions = missions.map((mission) => {
      if (mission.type === "weekly" && mission.id === "m3") {
        const nextCurrent = Math.min(mission.target, mission.current + Math.round(amount / 10));
        return {
          ...mission,
          current: nextCurrent,
          completed: nextCurrent >= mission.target,
        };
      }
      return mission;
    });
    setMissions(updatedMissions);

    // Check achievements
    const updatedAchievements = achievements.map((ach) => {
      if (ach.id === "a2" && nextLevel >= 2) {
        return { ...ach, unlocked: true };
      }
      return ach;
    });
    setAchievements(updatedAchievements);

    saveState(nextXp, streak, weeklyStreak, monthlyStreak, badges, updatedMissions, updatedAchievements);
  };

  const completeMission = (id: string) => {
    const mission = missions.find((m) => m.id === id);
    if (mission && !mission.completed) {
      const updatedMissions = missions.map((m) =>
        m.id === id ? { ...m, current: m.target, completed: true } : m
      );
      setMissions(updatedMissions);
      addXP(mission.xpReward, `Completed Mission: ${mission.title}`);
      saveState(xp + mission.xpReward, streak, weeklyStreak, monthlyStreak, badges, updatedMissions, achievements);
    }
  };

  const unlockBadge = (id: string) => {
    const updatedBadges = badges.map((badge) =>
      badge.id === id ? { ...badge, unlockedAt: new Date().toLocaleDateString() } : badge
    );
    setBadges(updatedBadges);
    addXP(100, `Unlocked Badge: ${badges.find((b) => b.id === id)?.title}`);
    saveState(xp + 100, streak, weeklyStreak, monthlyStreak, updatedBadges, missions, achievements);
  };

  const resetGamification = () => {
    setXp(0);
    setStreak(3);
    setWeeklyStreak(1);
    setMonthlyStreak(1);
    setBadges(INITIAL_BADGES);
    setMissions(INITIAL_MISSIONS);
    setAchievements(INITIAL_ACHIEVEMENTS);
    setXpEvents([]);
    saveState(0, 3, 1, 1, INITIAL_BADGES, INITIAL_MISSIONS, INITIAL_ACHIEVEMENTS);
  };

  const xpHistory = [120, 240, 480, 800, xp];

  return (
    <GamificationContext.Provider
      value={{
        xp,
        level,
        rank,
        streak,
        weeklyStreak,
        monthlyStreak,
        badges,
        missions,
        achievements,
        xpHistory,
        xpEvents,
        addXP,
        completeMission,
        unlockBadge,
        resetGamification,
      }}
    >
      {children}
      {/* Floating XP popups */}
      <div className="fixed bottom-6 right-6 z-50 pointer-events-none flex flex-col gap-2">
        {xpEvents.map((event) => (
          <div
            key={event.id}
            className="flex items-center gap-2 bg-[#050816]/90 border border-indigo-500/30 rounded-xl px-4 py-3 shadow-lg shadow-indigo-500/10 animate-bounce text-white"
          >
            <span className="text-emerald-400 font-black">+{event.amount} XP</span>
            <span className="text-xs text-slate-400">({event.reason})</span>
          </div>
        ))}
      </div>
    </GamificationContext.Provider>
  );
};

export const useGamification = () => {
  const context = useContext(GamificationContext);
  if (context === undefined) {
    throw new Error("useGamification must be used within a GamificationProvider");
  }
  return context;
};

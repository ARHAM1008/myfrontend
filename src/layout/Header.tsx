"use client";

import Link from "next/link";
import { Award, Bell, LogOut, Menu, UserCircle, Zap } from "lucide-react";
import SearchBar from "@/components/SearchBar";
import type { User } from "@/types";

type HeaderProps = {
  user: User;
  xp: number;
  streak: number;
  rank: string;
  onMenuClick: () => void;
  onLogout: () => void;
};

export default function Header({ user, xp, streak, rank, onMenuClick, onLogout }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#050816]/80 backdrop-blur-2xl">
      <div className="mx-auto flex min-h-16 w-full max-w-[1600px] flex-col gap-3 px-4 py-3 sm:px-6 lg:h-20 lg:flex-row lg:items-center lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={onMenuClick}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.055] text-slate-300 transition hover:border-cyan-300/40 hover:text-white"
            aria-label="Toggle navigation"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2 lg:hidden">
            <div className="rounded-xl border border-amber-400/20 bg-amber-400/10 px-2.5 py-1.5 text-xs font-black text-amber-300">
              {streak}d
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-sm font-black uppercase text-white">
              {user.name.charAt(0)}
            </div>
          </div>
        </div>

        <SearchBar className="min-w-0 flex-1 lg:mx-6" />

        <div className="hidden items-center justify-end gap-3 lg:flex">
          <div className="flex items-center gap-1.5 rounded-xl border border-amber-400/20 bg-amber-400/10 px-3 py-2 text-sm font-black text-amber-300">
            <Zap className="h-4 w-4 fill-amber-300" />
            {streak}-Day Streak
          </div>
          <div className="flex items-center gap-1.5 rounded-xl border border-indigo-400/20 bg-indigo-400/10 px-3 py-2 text-sm font-bold text-indigo-200">
            <Award className="h-4 w-4" />
            {xp} XP
          </div>
          <details className="relative">
            <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-xl border border-white/10 bg-white/[0.055] text-slate-300 transition hover:border-cyan-300/40 hover:text-white">
              <Bell className="h-5 w-5" />
              <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-cyan-300" />
            </summary>
            <div className="absolute right-0 mt-3 w-80 rounded-2xl border border-white/10 bg-[#0a0d1a]/95 p-4 shadow-2xl shadow-black/40 backdrop-blur-2xl">
              <p className="text-sm font-black text-white">Recent Alerts</p>
              <div className="mt-3 space-y-3 text-xs text-slate-400">
                <p className="rounded-xl border border-white/10 bg-white/[0.04] p-3">Your 3-day streak activated a bonus XP multiplier.</p>
                <p className="rounded-xl border border-white/10 bg-white/[0.04] p-3">A new challenge is ready in the system design library.</p>
              </div>
            </div>
          </details>
          <details className="relative">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl border border-white/10 bg-white/[0.055] p-1.5 pr-3 transition hover:border-cyan-300/40">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400 text-sm font-black uppercase text-white">
                {user.name.charAt(0)}
              </div>
              <span className="max-w-28 truncate text-sm font-bold text-slate-200">{user.name}</span>
            </summary>
            <div className="absolute right-0 mt-3 w-64 rounded-2xl border border-white/10 bg-[#0a0d1a]/95 p-2 shadow-2xl shadow-black/40 backdrop-blur-2xl">
              <div className="border-b border-white/10 p-3">
                <p className="truncate text-sm font-black text-white">{user.name}</p>
                <p className="mt-1 truncate text-xs text-slate-500">{user.email}</p>
                <p className="mt-2 text-[10px] font-black uppercase tracking-wide text-cyan-300">{rank}</p>
              </div>
              <Link href="/profile" className="mt-2 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/[0.06] hover:text-white">
                <UserCircle className="h-4 w-4" />
                Profile
              </Link>
              <button onClick={onLogout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/10 hover:text-rose-200">
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

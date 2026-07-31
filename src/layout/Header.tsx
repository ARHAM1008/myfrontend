"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Award, Bell, LogOut, Menu, UserCircle, Zap, Sun, Moon, Monitor,
  Flame, Settings, ChevronDown, Command, Search, X, CheckCircle2,
} from "lucide-react";
import { Avatar, Badge } from "@/components/ui";
import { useTheme } from "@/contexts/ThemeContext";
import { useToast } from "@/contexts/ToastContext";
import { cn } from "@/lib/utils";
import type { User } from "@/types";

type HeaderProps = {
  user: User;
  xp: number;
  streak: number;
  rank: string;
  onMenuClick: () => void;
  onLogout: () => void;
};

// ─── Breadcrumb ─────────────────────────────────────────────────────────────
function Breadcrumb() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length <= 1) return null;
  return (
    <nav className="hidden items-center gap-1 text-xs text-slate-500 lg:flex" aria-label="Breadcrumb">
      {segments.map((seg, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <span className="text-slate-700">/</span>}
          <span className={i === segments.length - 1 ? "font-bold text-slate-300 capitalize" : "capitalize hover:text-slate-300 cursor-pointer"}>
            {seg.replace(/-/g, " ")}
          </span>
        </span>
      ))}
    </nav>
  );
}

// ─── Global Search Bar ───────────────────────────────────────────────────────
function GlobalSearch({ onOpenCommand }: { onOpenCommand: () => void }) {
  return (
    <button
      onClick={onOpenCommand}
      className="group flex w-full max-w-[360px] items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.04] px-3.5 py-2 text-sm text-slate-500 transition-all hover:border-white/[0.12] hover:bg-white/[0.07] hover:text-slate-300"
      aria-label="Open command palette"
    >
      <Search className="h-4 w-4 shrink-0" />
      <span className="flex-1 text-left text-xs">Search or ask AI...</span>
      <span className="hidden items-center gap-1 rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 sm:flex">
        <Command className="h-2.5 w-2.5" /> K
      </span>
    </button>
  );
}

// ─── Notifications Dropdown ──────────────────────────────────────────────────
const MOCK_NOTIFICATIONS = [
  { id: "1", title: "New challenge available",   desc: "System Design: Real-time Chat", time: "2m ago",   read: false, type: "info" },
  { id: "2", title: "Streak milestone reached",  desc: "You've hit a 7-day streak! 🔥", time: "1h ago",   read: false, type: "success" },
  { id: "3", title: "Score improved",            desc: "Database design +12 points",    time: "3h ago",   read: true,  type: "success" },
  { id: "4", title: "New AI model available",    desc: "DeepSeek R1 added to chat",     time: "1d ago",   read: true,  type: "info" },
];

function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const ref = useRef<HTMLDivElement>(null);
  const unread = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.04] text-slate-400 transition-all hover:border-white/[0.14] hover:text-white"
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="notif-pulse absolute right-1.5 top-1.5 flex h-2 w-2 items-center justify-center rounded-full bg-cyan-400" />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-80 rounded-2xl border border-white/10 bg-[#0a0f22]/95 shadow-2xl shadow-black/50 backdrop-blur-2xl z-50"
          >
            <div className="flex items-center justify-between border-b border-white/[0.05] p-4">
              <p className="text-sm font-black text-white">Notifications</p>
              <button
                onClick={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
                className="text-xs font-semibold text-cyan-400 hover:text-cyan-300"
              >
                Mark all read
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto scrollbar-hide">
              {notifications.map((notif) => (
                <button
                  key={notif.id}
                  onClick={() => setNotifications((prev) => prev.map((n) => n.id === notif.id ? { ...n, read: true } : n))}
                  className={cn(
                    "w-full flex items-start gap-3 px-4 py-3 text-left transition-all hover:bg-white/[0.04]",
                    !notif.read && "bg-white/[0.02]"
                  )}
                >
                  <div className={cn(
                    "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                    notif.type === "success" ? "bg-emerald-500/20" : "bg-blue-500/20"
                  )}>
                    <CheckCircle2 className={cn("h-3 w-3", notif.type === "success" ? "text-emerald-400" : "text-blue-400")} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={cn("text-xs font-bold", notif.read ? "text-slate-400" : "text-white")}>{notif.title}</p>
                    <p className="text-[10px] text-slate-500 truncate">{notif.desc}</p>
                    <p className="text-[9px] text-slate-600 mt-0.5">{notif.time}</p>
                  </div>
                  {!notif.read && <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Profile Dropdown ────────────────────────────────────────────────────────
function ProfileMenu({ user, rank, onLogout }: { user: User; rank: string; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.04] p-1.5 pr-3 transition-all hover:border-white/[0.14]"
        aria-label="User menu" aria-haspopup="true" aria-expanded={open}
      >
        <Avatar name={user.name} size="sm" />
        <span className="hidden max-w-24 truncate text-xs font-bold text-slate-200 sm:block">{user.name.split(" ")[0]}</span>
        <ChevronDown className={cn("h-3 w-3 text-slate-500 transition-transform duration-200", open && "rotate-180")} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-60 rounded-2xl border border-white/10 bg-[#0a0f22]/95 shadow-2xl shadow-black/50 backdrop-blur-2xl z-50 overflow-hidden"
          >
            <div className="border-b border-white/[0.05] p-4">
              <div className="flex items-center gap-3">
                <Avatar name={user.name} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-black text-white">{user.name}</p>
                  <p className="truncate text-xs text-slate-500">{user.email}</p>
                </div>
              </div>
              <div className="mt-2.5">
                <Badge variant="info" size="sm">{rank}</Badge>
              </div>
            </div>
            <div className="p-2">
              <Link
                href="/profile"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-300 transition-all hover:bg-white/[0.06] hover:text-white"
              >
                <UserCircle className="h-4 w-4" />
                View Profile
              </Link>
              <Link
                href="/profile#settings"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-300 transition-all hover:bg-white/[0.06] hover:text-white"
              >
                <Settings className="h-4 w-4" />
                Settings
              </Link>
              <div className="my-1 mx-2 h-px bg-white/[0.05]" />
              <button
                onClick={() => { setOpen(false); onLogout(); }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold text-rose-400 transition-all hover:bg-rose-500/10 hover:text-rose-300"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Theme Toggle ─────────────────────────────────────────────────────────────
function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const { success } = useToast();
  const cycles: Array<typeof theme> = ["dark", "light", "system"];
  const icons = { dark: Moon, light: Sun, system: Monitor };
  const Icon = icons[theme];

  const toggle = () => {
    const next = cycles[(cycles.indexOf(theme) + 1) % cycles.length];
    setTheme(next);
    success("Theme changed", `Switched to ${next} mode`);
  };

  return (
    <button
      onClick={toggle}
      className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.04] text-slate-400 transition-all hover:border-white/[0.14] hover:text-white"
      aria-label={`Switch theme (current: ${theme})`}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

// ─── Main Header ──────────────────────────────────────────────────────────────
export default function Header({ user, xp, streak, rank, onMenuClick, onLogout }: HeaderProps) {
  const [commandOpen, setCommandOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#050816]/80 backdrop-blur-2xl">
        <div className="mx-auto flex h-14 w-full max-w-[1600px] items-center gap-3 px-4 sm:px-6 lg:px-6">

          {/* Menu toggle */}
          <button
            onClick={onMenuClick}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.04] text-slate-400 transition-all hover:border-white/[0.14] hover:text-white"
            aria-label="Toggle navigation"
          >
            <Menu className="h-4 w-4" />
          </button>

          {/* Breadcrumb */}
          <Breadcrumb />

          {/* Search (center) */}
          <div className="flex-1 flex justify-center px-2">
            <GlobalSearch onOpenCommand={() => setCommandOpen(true)} />
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Streak badge */}
            <div className="hidden items-center gap-1.5 rounded-xl border border-amber-500/20 bg-amber-500/10 px-2.5 py-1.5 sm:flex">
              <Flame className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span className="text-xs font-black text-amber-300">{streak}d</span>
            </div>
            {/* XP badge */}
            <div className="hidden items-center gap-1.5 rounded-xl border border-cyan-500/20 bg-cyan-500/10 px-2.5 py-1.5 sm:flex">
              <Zap className="h-3.5 w-3.5 text-cyan-400" />
              <span className="text-xs font-black text-cyan-300">{xp} XP</span>
            </div>

            <ThemeToggle />
            <NotificationsMenu />
            <ProfileMenu user={user} rank={rank} onLogout={onLogout} />
          </div>
        </div>
      </header>
    </>
  );
}

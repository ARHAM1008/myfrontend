"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell, ChevronDown, CheckCircle2, Command,
  Flame, LogOut, Menu, Search, Settings,
  UserCircle, Zap, X,
} from "lucide-react";
import { Avatar, Badge } from "@/components/ui";
import { ThemeSettingsModal } from "@/components/ThemeSettingsModal";
import { GlobalSearch } from "@/components/GlobalSearch";
import { useTheme } from "@/contexts/ThemeContext";
import { useToast } from "@/contexts/ToastContext";
import { cn } from "@/lib/utils";
import type { User } from "@/types";

type HeaderProps = {
  user: User; xp: number; streak: number; rank: string;
  onMenuClick: () => void; onLogout: () => void;
  /** Optional: parent can pass setter so Cmd+K also opens from layout */
  onOpenSearch?: () => void;
};

// ─── Breadcrumb ───────────────────────────────────────────────
function Breadcrumb() {
  const pathname = usePathname();
  const segs = pathname.split("/").filter(Boolean);
  if (segs.length <= 1) return null;
  return (
    <nav className="hidden items-center gap-1 text-xs text-slate-600 lg:flex" aria-label="Breadcrumb">
      {segs.map((s, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <span className="text-slate-700">/</span>}
          <span className={cn(
            "capitalize",
            i === segs.length - 1
              ? "font-bold text-slate-300"
              : "hover:text-slate-400 cursor-pointer"
          )}>
            {s.replace(/-/g, " ")}
          </span>
        </span>
      ))}
    </nav>
  );
}

// ─── Notifications ────────────────────────────────────────────
const NOTIFS = [
  { id:"1", title:"New challenge available",  desc:"System Design: Real-time Chat", time:"2m",  read:false, type:"info"    },
  { id:"2", title:"Streak milestone! 🔥",      desc:"You've hit a 7-day streak",     time:"1h",  read:false, type:"success" },
  { id:"3", title:"Score improved",            desc:"Database design +12 pts",       time:"3h",  read:true,  type:"success" },
  { id:"4", title:"New AI model",              desc:"DeepSeek R1 available in chat", time:"1d",  read:true,  type:"info"    },
];

function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const [list, setList] = useState(NOTIFS);
  const ref = useRef<HTMLDivElement>(null);
  const unread = list.filter(n => !n.read).length;

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.04] text-slate-400 transition-all hover:border-white/[0.14] hover:text-white"
        aria-label="Notifications"
        aria-haspopup="true"
        aria-expanded={open}
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="notif-pulse absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-cyan-400" />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: .97 }}
            animate={{ opacity: 1, y: 0, scale: 1  }}
            exit={{    opacity: 0, y: 6, scale: .97 }}
            transition={{ duration: .15 }}
            className="absolute right-0 mt-2 w-80 rounded-2xl border border-white/10 bg-[#0a0e22]/95 shadow-2xl backdrop-blur-2xl z-50 overflow-hidden"
            role="menu"
          >
            <div className="flex items-center justify-between border-b border-white/[0.06] p-4">
              <p className="text-sm font-black text-white">Notifications</p>
              <button
                onClick={() => setList(l => l.map(n => ({ ...n, read: true })))}
                className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
              >
                Mark all read
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto scrollbar-hide">
              {list.map(n => (
                <button
                  key={n.id}
                  onClick={() => setList(l => l.map(x => x.id === n.id ? { ...x, read: true } : x))}
                  className={cn(
                    "w-full flex items-start gap-3 px-4 py-3 text-left transition-all hover:bg-white/[0.04]",
                    !n.read && "bg-white/[0.02]"
                  )}
                  role="menuitem"
                >
                  <div className={cn(
                    "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                    n.type === "success" ? "bg-emerald-500/20" : "bg-blue-500/20"
                  )}>
                    <CheckCircle2 className={cn(
                      "h-3 w-3",
                      n.type === "success" ? "text-emerald-400" : "text-blue-400"
                    )} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={cn("text-xs font-bold", n.read ? "text-slate-400" : "text-white")}>
                      {n.title}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">{n.desc}</p>
                    <p className="text-[9px] text-slate-700 mt-0.5">{n.time} ago</p>
                  </div>
                  {!n.read && <div className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Profile dropdown ─────────────────────────────────────────
function ProfileMenu({ user, rank, onLogout }: { user: User; rank: string; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.04] p-1.5 pr-3 transition-all hover:border-white/[0.14]"
        aria-label="User menu"
        aria-haspopup="true"
        aria-expanded={open}
      >
        <Avatar name={user.name} size="sm" />
        <span className="hidden max-w-[80px] truncate text-xs font-bold text-slate-200 sm:block">
          {user.name.split(" ")[0]}
        </span>
        <ChevronDown className={cn(
          "h-3 w-3 text-slate-500 transition-transform duration-200",
          open && "rotate-180"
        )} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: .97 }}
            animate={{ opacity: 1, y: 0, scale: 1  }}
            exit={{    opacity: 0, y: 6, scale: .97 }}
            transition={{ duration: .15 }}
            className="absolute right-0 mt-2 w-56 rounded-2xl border border-white/10 bg-[#0a0e22]/95 shadow-2xl backdrop-blur-2xl z-50 overflow-hidden"
          >
            <div className="border-b border-white/[0.06] p-4">
              <div className="flex items-center gap-3">
                <Avatar name={user.name} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-black text-white">{user.name}</p>
                  <p className="truncate text-xs text-slate-500">{user.email}</p>
                </div>
              </div>
              <div className="mt-2">
                <Badge variant="info" size="sm">{rank}</Badge>
              </div>
            </div>

            <div className="p-2">
              {[
                { href: "/profile",          icon: UserCircle, label: "View Profile" },
                { href: "/profile#settings", icon: Settings,   label: "Settings"     },
              ].map(item => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-300 transition-all hover:bg-white/[0.06] hover:text-white"
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              ))}
              <div className="my-1 mx-2 h-px bg-white/[0.05]" />
              <button
                onClick={() => { setOpen(false); onLogout(); }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold text-rose-400 transition-all hover:bg-rose-500/10 hover:text-rose-300"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main Header ──────────────────────────────────────────────
export default function Header({
  user, xp, streak, rank, onMenuClick, onLogout, onOpenSearch,
}: HeaderProps) {
  const [themeOpen,  setThemeOpen]  = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { theme } = useTheme();
  const { success } = useToast();

  // Expose open handler to parent via callback prop
  useEffect(() => {
    if (onOpenSearch) {
      // bind Cmd/Ctrl+K at header level too so it works site-wide
    }
  }, [onOpenSearch]);

  const openSearch = () => {
    setSearchOpen(true);
    onOpenSearch?.();
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#050816]/80 backdrop-blur-2xl">
        <div className="mx-auto flex h-14 w-full max-w-[1600px] items-center gap-3 px-4 sm:px-5 lg:px-6">

          {/* Menu toggle */}
          <button
            onClick={onMenuClick}
            aria-label="Toggle navigation"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.04] text-slate-400 transition-all hover:border-white/[0.14] hover:text-white"
          >
            <Menu className="h-4 w-4" />
          </button>

          <Breadcrumb />

          {/* ── Search trigger (now opens GlobalSearch) ── */}
          <div className="flex-1 flex justify-center px-2">
            <button
              onClick={openSearch}
              className="group flex w-full max-w-[360px] items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.04] px-3.5 py-2 text-xs text-slate-500 transition-all hover:border-white/[0.12] hover:bg-white/[0.07] hover:text-slate-300"
              aria-label="Open search"
              data-cursor="Search"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="flex-1 text-left">Search pages, commands…</span>
              <span className="hidden items-center gap-1 rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-bold sm:flex">
                <Command className="h-2.5 w-2.5" /> K
              </span>
            </button>
          </div>

          {/* Right cluster */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Streak */}
            <motion.div
              whileHover={{ scale: 1.06 }}
              className="hidden items-center gap-1.5 rounded-xl border border-amber-500/20 bg-amber-500/10 px-2.5 py-1.5 sm:flex"
            >
              <Flame className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span className="text-xs font-black text-amber-300">{streak}d</span>
            </motion.div>

            {/* XP */}
            <motion.div
              whileHover={{ scale: 1.06 }}
              className="hidden items-center gap-1.5 rounded-xl border border-cyan-500/20 bg-cyan-500/10 px-2.5 py-1.5 sm:flex"
            >
              <Zap className="h-3.5 w-3.5 text-cyan-400" />
              <span className="text-xs font-black text-cyan-300">{xp} XP</span>
            </motion.div>

            {/* Theme picker */}
            <button
              onClick={() => setThemeOpen(true)}
              aria-label="Theme picker"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.04] text-slate-400 transition-all hover:border-white/[0.14] hover:text-white"
              data-cursor="Themes"
            >
              <div
                className="h-4 w-4 rounded-full border-2 border-slate-500"
                style={{
                  background:
                    "conic-gradient(#3b82f6 0%, #06b6d4 33%, #8b5cf6 66%, #3b82f6 100%)",
                }}
              />
            </button>

            <NotificationsMenu />
            <ProfileMenu user={user} rank={rank} onLogout={onLogout} />
          </div>
        </div>
      </header>

      {/* Modals */}
      <ThemeSettingsModal open={themeOpen}  onClose={() => setThemeOpen(false)} />
      <GlobalSearch       isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

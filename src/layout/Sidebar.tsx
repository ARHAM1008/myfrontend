"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3, BookOpen, Brain, Code2, Cpu, History, LayoutDashboard,
  LogOut, MessageSquare, Settings, Shield, SquareTerminal,
  Trophy, UserCircle, X, ChevronLeft, Zap, Flame, Palette,
} from "lucide-react";
import { Avatar, Badge } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { User } from "@/types";

const NAV_GROUPS = [
  {
    label: "Core",
    items: [
      { href:"/dashboard",    icon:LayoutDashboard, label:"Dashboard",   badge:null      },
      { href:"/challenges",   icon:BookOpen,         label:"Challenges",  badge:null      },
      { href:"/interview",    icon:Brain,            label:"Interview",   badge:"AI"      },
    ],
  },
  {
    label: "Tools",
    items: [
      { href:"/compiler",     icon:SquareTerminal,  label:"Compiler",    badge:null      },
      { href:"/editor",       icon:Code2,           label:"Playground",  badge:null      },
      { href:"/chat",         icon:MessageSquare,   label:"AI Chat",     badge:"Groq"    },
      { href:"/agent",        icon:Cpu,             label:"AI Agent",    badge:"New"     },
    ],
  },
  {
    label: "Progress",
    items: [
      { href:"/history",      icon:History,         label:"History",     badge:null      },
      { href:"/analytics",    icon:BarChart3,        label:"Analytics",   badge:null      },
      { href:"/leaderboard",  icon:Trophy,           label:"Leaderboard", badge:null      },
    ],
  },
  {
    label: "Account",
    items: [
      { href:"/profile",      icon:UserCircle,      label:"Profile",     badge:null      },
      { href:"/profile#settings", icon:Settings,    label:"Settings",    badge:null      },
    ],
  },
];

type SidebarProps = {
  user: User; xp: number; level: number; rank: string; streak: number;
  isExpanded: boolean; isMobileOpen: boolean;
  setExpanded: (v:boolean) => void; closeMobile: () => void; onLogout: () => void;
};

export default function Sidebar(props: SidebarProps) {
  return (
    <>
      <DesktopSidebar {...props} />
      <MobileSidebar {...props} />
    </>
  );
}

function DesktopSidebar({ user, xp, level, rank, streak, isExpanded, setExpanded, onLogout }: SidebarProps) {
  return (
    <motion.aside
      animate={{ width: isExpanded ? 268 : 66 }}
      transition={{ duration: .22, ease:[.4,0,.2,1] }}
      className="relative hidden h-screen flex-shrink-0 flex-col overflow-hidden lg:flex
        border-r border-white/[0.05] bg-[#07091a]/90 shadow-2xl shadow-black/40 backdrop-blur-2xl"
    >
      <SidebarContent user={user} xp={xp} level={level} rank={rank} streak={streak}
        expanded={isExpanded} onLogout={onLogout} />
      {/* Toggle chevron */}
      <button
        onClick={() => setExpanded(!isExpanded)}
        className="absolute -right-3 top-[72px] z-20 flex h-6 w-6 items-center justify-center rounded-full
          border border-white/10 bg-[#0a0e1f] text-slate-500 shadow-lg transition-colors hover:text-white"
        aria-label={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
      >
        <ChevronLeft className={cn("h-3 w-3 transition-transform duration-200", !isExpanded && "rotate-180")} />
      </button>
    </motion.aside>
  );
}

function MobileSidebar({ user, xp, level, rank, streak, isMobileOpen, closeMobile, onLogout }: SidebarProps) {
  return (
    <AnimatePresence>
      {isMobileOpen && (
        <>
          <motion.button initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
            onClick={closeMobile} aria-label="Close navigation" />
          <motion.aside
            initial={{ x:"-100%" }} animate={{ x:0 }} exit={{ x:"-100%" }}
            transition={{ type:"spring", damping:28, stiffness:220 }}
            className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col overflow-hidden lg:hidden
              border-r border-white/[0.06] bg-[#07091a]/95 shadow-2xl backdrop-blur-2xl"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={{ left: 0.3, right: 0 }}
            onDragEnd={(_: any, info: any) => { if (info.offset.x < -60) closeMobile(); }}
          >
            <button onClick={closeMobile}
              className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300"
              aria-label="Close navigation">
              <X className="h-4 w-4" />
            </button>
            <SidebarContent user={user} xp={xp} level={level} rank={rank} streak={streak}
              expanded onLogout={onLogout} onNavigate={closeMobile} />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function SidebarContent({ user, xp, level, rank, streak, expanded: show, onLogout, onNavigate }: {
  user:User; xp:number; level:number; rank:string; streak:number;
  expanded:boolean; onLogout:()=>void; onNavigate?:()=>void;
}) {
  const pathname  = usePathname();
  const xpPercent = ((xp % 1000) / 1000) * 100;

  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex h-[62px] items-center gap-3 border-b border-white/[0.05] px-4">
        <motion.div whileHover={{ scale:1.08, rotate:5 }} transition={{ type:"spring", stiffness:400, damping:15 }}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 shadow-lg shadow-cyan-500/20">
          <Code2 className="h-4.5 w-4.5 text-white" />
        </motion.div>
        <AnimatePresence>
          {show && (
            <motion.div initial={{ opacity:0, x:-8 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-8 }} transition={{ duration:.15 }} className="min-w-0">
              <p className="text-sm font-black leading-none text-white">CodeMentor</p>
              <p className="mt-0.5 text-[9px] font-bold uppercase tracking-widest text-cyan-400">AI Platform</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* XP / Streak mini-card */}
      <div className={cn("px-3 py-3", !show && "flex justify-center")}>
        {show ? (
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-3">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-black text-white">Lvl {level}</span>
              <div className="flex items-center gap-1.5">
                <Flame className="h-3.5 w-3.5 text-amber-400" />
                <span className="font-bold text-amber-300">{streak}d</span>
                <Zap className="h-3.5 w-3.5 text-cyan-400 ml-1" />
                <span className="font-bold text-cyan-300">{xp} XP</span>
              </div>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                initial={{ width: 0 }}
                animate={{ width: `${xpPercent}%` }}
                transition={{ duration: .8, ease: "easeOut" }}
              />
            </div>
            <p className="mt-1 text-[9px] text-slate-600 font-semibold">{rank}</p>
          </div>
        ) : (
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.03] text-xs font-black text-indigo-300">
            L{level}
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-2.5 pb-4 scrollbar-hide space-y-0.5" aria-label="Main navigation">
        {NAV_GROUPS.map(group => (
          <div key={group.label}>
            {show && <p className="mb-1 mt-4 px-2 text-[9px] font-black uppercase tracking-widest text-slate-700">{group.label}</p>}
            {!show && <div className="my-2 mx-2 h-px bg-white/[0.04]" />}

            {group.items.map(item => {
              const Icon   = item.icon;
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link key={item.href + item.label} href={item.href} onClick={onNavigate}
                  title={!show ? item.label : undefined}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex h-10 items-center gap-3 rounded-xl px-2.5 text-sm font-semibold transition-all duration-150",
                    !show && "justify-center",
                    active
                      ? "bg-gradient-to-r from-indigo-500/15 to-cyan-500/8 text-white border border-indigo-500/20"
                      : "text-slate-500 hover:bg-white/[0.05] hover:text-white"
                  )}
                >
                  {active && (
                    <motion.div layoutId="sidebar-pill"
                      className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r-full bg-gradient-to-b from-indigo-400 to-cyan-400" />
                  )}
                  <Icon className={cn("h-4 w-4 shrink-0 transition-transform", !active && "group-hover:scale-110 group-hover:text-[var(--accent)]")} />
                  {show && <span className="flex-1 truncate">{item.label}</span>}
                  {show && item.badge && (
                    <span className="rounded-md bg-indigo-500/20 px-1.5 py-0.5 text-[9px] font-black text-indigo-300 border border-indigo-500/15">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}

        {user.role === "admin" && (
          <Link href="/admin" onClick={onNavigate}
            className={cn("flex h-10 items-center gap-3 rounded-xl px-2.5 text-sm font-semibold text-slate-500 transition-all hover:bg-white/[0.05] hover:text-white", !show && "justify-center", pathname.startsWith("/admin") && "bg-red-500/10 text-red-300 border border-red-500/15")}>
            <Shield className="h-4 w-4 shrink-0" />
            {show && <span>Admin</span>}
          </Link>
        )}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/[0.05] p-2.5 space-y-1">
        {show ? (
          <div className="flex items-center gap-3 rounded-xl border border-white/[0.05] bg-white/[0.03] p-2.5">
            {/* Avatar with pulse ring */}
            <div className="relative shrink-0">
              <Avatar name={user.name} size="sm" />
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#07091a] bg-emerald-400 notif-pulse" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-black text-white">{user.name}</p>
              <p className="truncate text-[10px] text-slate-500">{user.email}</p>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="relative">
              <Avatar name={user.name} size="sm" />
              <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border-2 border-[#07091a] bg-emerald-400" />
            </div>
          </div>
        )}
        <button onClick={onLogout}
          title={!show ? "Logout" : undefined}
          className={cn("flex h-9 w-full items-center gap-2.5 rounded-xl px-2.5 text-xs font-bold text-rose-400 transition-all hover:bg-rose-500/10 hover:text-rose-300", !show && "justify-center")}>
          <LogOut className="h-4 w-4 shrink-0" />
          {show && "Logout"}
        </button>
      </div>
    </div>
  );
}

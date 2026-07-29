"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Code2,
  History,
  LayoutDashboard,
  LogOut,
  Settings,
  Shield,
  SquareTerminal,
  Trophy,
  UserCircle,
  X,
} from "lucide-react";
import XPCard from "@/components/XPCard";
import { cn } from "@/lib/utils";
import type { User } from "@/types";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/challenges", icon: BookOpen, label: "Challenges" },
  { href: "/editor", icon: Code2, label: "Playground" },
  { href: "/compiler", icon: SquareTerminal, label: "Compiler" },
  { href: "/history", icon: History, label: "History" },
  { href: "/analytics", icon: BarChart3, label: "Analytics" },
  { href: "/analytics#leaderboard", icon: Trophy, label: "Leaderboard" },
  { href: "/profile", icon: UserCircle, label: "Profile" },
  { href: "/profile#settings", icon: Settings, label: "Settings" },
];

type SidebarProps = {
  user: User;
  xp: number;
  level: number;
  rank: string;
  isExpanded: boolean;
  isMobileOpen: boolean;
  setExpanded: (expanded: boolean) => void;
  closeMobile: () => void;
  onLogout: () => void;
};

export default function Sidebar(props: SidebarProps) {
  return (
    <>
      <DesktopSidebar {...props} />
      <MobileSidebar {...props} />
    </>
  );
}

function DesktopSidebar({ user, xp, level, rank, isExpanded, onLogout }: SidebarProps) {
  return (
    <motion.aside
      animate={{ width: isExpanded ? 280 : 80 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="sidebar hidden h-screen flex-shrink-0 flex-col overflow-hidden border-r border-white/10 bg-[#070a15]/80 shadow-2xl shadow-black/20 backdrop-blur-2xl lg:flex"
    >
      <SidebarContent user={user} xp={xp} level={level} rank={rank} expanded={isExpanded} onLogout={onLogout} />
    </motion.aside>
  );
}

function MobileSidebar({ user, xp, level, rank, isMobileOpen, closeMobile, onLogout }: SidebarProps) {
  return (
    <AnimatePresence>
      {isMobileOpen && (
        <>
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm lg:hidden"
            onClick={closeMobile}
            aria-label="Close navigation"
          />
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 220 }}
            className="sidebar fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col overflow-hidden border-r border-white/10 bg-[#070a15]/95 shadow-2xl shadow-black/40 backdrop-blur-2xl lg:hidden"
          >
            <button
              onClick={closeMobile}
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.055] text-slate-300"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent
              user={user}
              xp={xp}
              level={level}
              rank={rank}
              expanded
              onLogout={onLogout}
              onNavigate={closeMobile}
            />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function SidebarContent({
  user,
  xp,
  level,
  rank,
  expanded,
  onLogout,
  onNavigate,
}: {
  user: User;
  xp: number;
  level: number;
  rank: string;
  expanded: boolean;
  onLogout: () => void;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const labelClass = expanded ? "opacity-100" : "w-0 opacity-0";

  return (
    <>
      <div className="flex h-20 items-center gap-3 border-b border-white/10 px-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 shadow-lg shadow-cyan-500/15">
          <Code2 className="h-5 w-5 text-white" />
        </div>
        <div className={cn("min-w-0 transition-all duration-200", labelClass)}>
          <p className="text-lg font-black leading-none text-white">CodeMentor</p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-cyan-300">System Design Lab</p>
        </div>
      </div>

      <div className="px-3 py-4">
        {expanded ? (
          <XPCard xp={xp} level={level} rank={rank} compact />
        ) : (
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-300/10 text-xs font-black text-cyan-200">
            L{level}
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.href.includes("#") ? pathname === item.href.split("#")[0] : pathname === item.href;

          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={onNavigate}
              title={expanded ? undefined : item.label}
              className={cn(
                "group flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold text-slate-400 transition-all duration-200 hover:bg-white/[0.06] hover:text-white",
                !expanded && "justify-center",
                active && "border border-cyan-300/20 bg-cyan-300/10 text-cyan-200"
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className={cn("truncate transition-all duration-200", labelClass)}>{item.label}</span>
            </Link>
          );
        })}
        {user.role === "admin" && (
          <Link
            href="/admin"
            onClick={onNavigate}
            title={expanded ? undefined : "Admin"}
            className={cn(
              "group flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold text-slate-400 transition-all duration-200 hover:bg-white/[0.06] hover:text-white",
              !expanded && "justify-center",
              pathname.startsWith("/admin") && "border border-cyan-300/20 bg-cyan-300/10 text-cyan-200"
            )}
          >
            <Shield className="h-5 w-5 shrink-0" />
            <span className={cn("truncate transition-all duration-200", labelClass)}>Admin</span>
          </Link>
        )}
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className={cn("mb-3 rounded-2xl border border-white/10 bg-white/[0.045] p-3 transition-all duration-200", !expanded && "hidden")}>
          <p className="truncate text-sm font-black text-white">{user.name}</p>
          <p className="mt-1 truncate text-xs text-slate-500">{user.email}</p>
        </div>
        <button
          onClick={onLogout}
          title={expanded ? undefined : "Logout"}
          className={cn(
            "flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-bold text-rose-300 transition hover:bg-rose-500/10 hover:text-rose-200",
            !expanded && "justify-center"
          )}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          <span className={cn("truncate transition-all duration-200", labelClass)}>Logout</span>
        </button>
      </div>
    </>
  );
}




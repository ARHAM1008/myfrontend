"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, BookOpen, History, BarChart3, UserCircle,
  LogOut, Code2, ChevronLeft, Menu, X, Shield, Zap, Award, Bell, Search, Settings
} from "lucide-react";
import { authService } from "@/services/authService";
import { useGamification } from "@/context/GamificationContext";
import type { User } from "@/types";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/challenges", icon: BookOpen, label: "Challenges" },
  { href: "/editor", icon: Code2, label: "Playground" },
  { href: "/history", icon: History, label: "History" },
  { href: "/analytics", icon: BarChart3, label: "Analytics" },
  { href: "/profile", icon: UserCircle, label: "Profile" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const { xp, level, rank, streak } = useGamification();

  useEffect(() => {
    const token = authService.getToken();
    if (!token) {
      router.push("/login");
      return;
    }
    const storedUser = authService.getStoredUser();
    if (storedUser) {
      setUser(storedUser);
    } else {
      authService.getProfile().then(setUser).catch(() => router.push("/login"));
    }
  }, [router]);

  const handleLogout = () => {
    authService.logout();
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050816]">
        <div className="relative w-16 h-16">
          <div className="absolute w-full h-full border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  const xpProgress = (xp % 1000) / 10; // Percentage of XP progress to next level

  return (
    <div className="min-h-screen flex bg-[#050816] text-white">
      {/* Desktop Sidebar */}
      <aside
        className={`sidebar hidden lg:flex flex-col ${collapsed ? "w-20" : "w-64"} transition-all duration-300 fixed inset-y-0 left-0 z-40`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 h-16 border-b border-white/5 bg-black/10">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/10">
            <Code2 className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <span className="text-lg font-black tracking-wider whitespace-nowrap">
              CODE<span className="text-cyan-400">MENTOR</span>
            </span>
          )}
        </div>

        {/* Gamification Level Mini-Card */}
        {!collapsed && (
          <div className="mx-4 my-4 p-4 rounded-xl border border-white/5 bg-white/5 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">XP Milestones</span>
              <span className="text-xs font-extrabold text-cyan-400">LVL {level}</span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${xpProgress}%` }}
                transition={{ duration: 0.8 }}
                className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full"
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              <span>{xp % 1000} / 1000 XP</span>
              <span className="text-indigo-400">{rank.split(" ")[0]}</span>
            </div>
          </div>
        )}

        {/* Nav Links */}
        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`sidebar-link relative group ${isActive ? "active text-cyan-400 font-bold bg-indigo-500/10 border-l-2 border-cyan-400" : ""} ${collapsed ? "justify-center !px-3" : ""}`}
                title={collapsed ? item.label : undefined}
              >
                <item.icon className={`w-5 h-5 shrink-0 ${isActive ? "text-cyan-400" : "text-slate-400 group-hover:text-white"}`} />
                {!collapsed && <span>{item.label}</span>}
                {isActive && (
                  <motion.div
                    layoutId="active-indicator"
                    className="absolute right-2 w-1.5 h-1.5 rounded-full bg-cyan-400"
                  />
                )}
              </Link>
            );
          })}

          {user.role === "admin" && (
            <Link
              href="/admin"
              className={`sidebar-link relative group ${pathname.startsWith("/admin") ? "active text-cyan-400 font-bold bg-indigo-500/10 border-l-2 border-cyan-400" : ""} ${collapsed ? "justify-center !px-3" : ""}`}
              title={collapsed ? "Admin" : undefined}
            >
              <Shield className="w-5 h-5 shrink-0 text-slate-400 group-hover:text-white" />
              {!collapsed && <span>Admin</span>}
            </Link>
          )}
        </nav>

        {/* Bottom Collapse & Logout Section */}
        <div className="p-3 border-t border-white/5 space-y-1 bg-black/10">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="sidebar-link w-full justify-center text-slate-400 hover:text-white"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <ChevronLeft className={`w-5 h-5 transition-transform ${collapsed ? "rotate-180" : ""}`} />
          </button>
          <button
            onClick={handleLogout}
            className={`sidebar-link w-full text-rose-400 hover:text-white hover:bg-rose-500/15 ${collapsed ? "justify-center !px-3" : ""}`}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {!collapsed && <span className="font-semibold">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Desktop & Mobile Header Navbar */}
        <header className={`h-16 border-b border-white/5 fixed top-0 right-0 z-30 bg-[#050816]/80 backdrop-blur-xl transition-all duration-300 ${collapsed ? "lg:left-20" : "lg:left-64"} left-0`}>
          <div className="h-full px-6 flex items-center justify-between">
            {/* Left: Mobile hamburger */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg"
                aria-label="Open menu"
              >
                <Menu className="w-6 h-6" />
              </button>

              {/* Search Bar mockup */}
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/5 text-slate-500 w-64 text-sm hover:border-white/10 transition-colors">
                <Search className="w-4 h-4" />
                <span>Search dashboard...</span>
              </div>
            </div>

            {/* Right: Gamification Info, Notifications, Profile Dropdown */}
            <div className="flex items-center gap-4">
              {/* Daily Streak Flame */}
              <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-xl text-sm font-black shadow-sm" title="Active Daily Streak">
                <Zap className="w-4 h-4 fill-amber-500 text-amber-500" />
                <span>{streak}d Streak</span>
              </div>

              {/* XP display */}
              <div className="hidden md:flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl text-sm font-bold">
                <Award className="w-4 h-4" />
                <span>{xp} XP</span>
              </div>

              {/* Notification icon */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors relative"
                >
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-cyan-400 rounded-full border-2 border-[#050816]" />
                </button>

                {/* Notifications dropdown menu */}
                <AnimatePresence>
                  {showNotifications && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-2 w-80 glass-card-static border border-white/10 rounded-2xl shadow-2xl p-4 z-50 text-left"
                      >
                        <h4 className="font-extrabold text-sm border-b border-white/5 pb-2 mb-2 flex items-center justify-between">
                          <span>Recent Alerts</span>
                          <span className="text-[10px] text-cyan-400 bg-cyan-400/10 px-2 py-0.5 rounded-full uppercase">New</span>
                        </h4>
                        <div className="space-y-3 py-1">
                          <div className="text-xs border-b border-white/5 pb-2">
                            <p className="font-bold text-white">Daily Streak Multiplier!</p>
                            <p className="text-slate-400 mt-0.5">Your 3-day active streak has activated a 1.2x XP multiplier.</p>
                          </div>
                          <div className="text-xs">
                            <p className="font-bold text-white">AI Mentor Tip</p>
                            <p className="text-slate-400 mt-0.5">Try the Monaco Code Playground to practice writing microservices pipelines.</p>
                          </div>
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>

              {/* Profile drop Menu */}
              <div className="relative">
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center gap-2 hover:bg-white/5 p-1 rounded-xl transition-colors border border-transparent hover:border-white/5"
                >
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 text-white font-extrabold flex items-center justify-center uppercase text-sm shadow-md">
                    {user.name.charAt(0)}
                  </div>
                  <span className="text-sm font-semibold hidden md:inline text-slate-300">{user.name}</span>
                </button>

                <AnimatePresence>
                  {showProfileMenu && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowProfileMenu(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-2 w-56 glass-card-static border border-white/10 rounded-2xl shadow-2xl p-2 z-50 text-left font-sans"
                      >
                        <div className="p-3 border-b border-white/5 mb-1.5">
                          <p className="font-bold text-sm text-white">{user.name}</p>
                          <p className="text-xs text-slate-400 mt-0.5 truncate">{user.email}</p>
                          <p className="text-[10px] text-cyan-400 font-black uppercase tracking-wider mt-1">{rank}</p>
                        </div>
                        <Link href="/profile" className="flex items-center gap-2 px-3 py-2 text-xs font-semibold hover:bg-white/5 text-slate-300 rounded-lg transition-colors" onClick={() => setShowProfileMenu(false)}>
                          <UserCircle className="w-4 h-4 text-slate-400" />
                          <span>My Profile</span>
                        </Link>
                        <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-2 text-xs font-semibold hover:bg-rose-500/10 text-rose-400 w-full text-left rounded-lg transition-colors">
                          <LogOut className="w-4 h-4 text-rose-400" />
                          <span>Log Out</span>
                        </button>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Sidebar Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="lg:hidden fixed inset-0 bg-black/80 z-50 backdrop-blur-sm"
                onClick={() => setMobileOpen(false)}
              />
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 180 }}
                className="lg:hidden fixed left-0 inset-y-0 w-72 sidebar z-50 p-4 flex flex-col"
              >
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center">
                      <Code2 className="w-4.5 h-4.5 text-white" />
                    </div>
                    <span className="text-lg font-black">CODE<span className="text-cyan-400">MENTOR</span></span>
                  </div>
                  <button onClick={() => setMobileOpen(false)} className="p-1.5 hover:bg-white/5 rounded-lg" aria-label="Close menu">
                    <X className="w-6 h-6" />
                  </button>
                </div>

                {/* Mobile Gamification level view */}
                <div className="p-4 rounded-xl border border-white/5 bg-white/5 flex flex-col gap-2 mb-6">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-400">Level Progression</span>
                    <span className="font-extrabold text-cyan-400">LVL {level}</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400" style={{ width: `${xpProgress}%` }} />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-bold">
                    <span>{xp % 1000} / 1000 XP</span>
                    <span className="text-indigo-400">{rank}</span>
                  </div>
                </div>

                <nav className="space-y-1 flex-1">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`sidebar-link ${pathname === item.href ? "active text-cyan-400 font-bold bg-indigo-500/10 border-l-2 border-cyan-400" : ""}`}
                    >
                      <item.icon className="w-5 h-5 text-slate-400" />
                      <span>{item.label}</span>
                    </Link>
                  ))}
                  {user.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className={`sidebar-link ${pathname.startsWith("/admin") ? "active text-cyan-400 font-bold bg-indigo-500/10 border-l-2 border-cyan-400" : ""}`}
                    >
                      <Shield className="w-5 h-5 text-slate-400" />
                      <span>Admin</span>
                    </Link>
                  )}
                </nav>

                <div className="border-t border-white/5 pt-4 space-y-1.5">
                  <button onClick={handleLogout} className="sidebar-link w-full text-rose-400 hover:bg-rose-500/10">
                    <LogOut className="w-5 h-5" />
                    <span>Logout</span>
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Main Content Area */}
        <main className={`flex-1 transition-all duration-300 ${collapsed ? "lg:ml-20" : "lg:ml-64"} pt-16`}>
          <div className="p-6 lg:p-8 max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

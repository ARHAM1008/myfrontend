"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Header from "@/layout/Header";
import Sidebar from "@/layout/Sidebar";
import { CommandPalette } from "@/components/CommandPalette";
import { useSidebar } from "@/hooks/useSidebar";
import { authService } from "@/services/authService";
import { useGamification } from "@/context/GamificationContext";
import { pageTransition } from "@/animations/variants";
import type { User } from "@/types";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const sidebar = useSidebar();
  const [user, setUser] = useState<User | null>(() => authService.getStoredUser());
  const [commandOpen, setCommandOpen] = useState(false);
  const { xp, level, rank, streak } = useGamification();

  useEffect(() => {
    const token = authService.getToken();
    if (!token) {
      router.push("/login");
      return;
    }

    if (!user) {
      authService.getProfile().then(setUser).catch(() => router.push("/login"));
    }
  }, [router, user]);

  // Ctrl+K Command Palette shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  const handleLogout = () => {
    authService.logout();
  };

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050816] text-white">
        <div className="relative">
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-indigo-500/20 border-t-indigo-400" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-4 w-4 rounded-full bg-indigo-400 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-screen overflow-hidden bg-[#050816] text-white">
      <Sidebar
        user={user}
        xp={xp}
        level={level}
        rank={rank}
        streak={streak}
        isExpanded={sidebar.isExpanded}
        isMobileOpen={sidebar.isMobileOpen}
        setExpanded={sidebar.setExpanded}
        closeMobile={sidebar.closeMobile}
        onLogout={handleLogout}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header
          user={user}
          xp={xp}
          streak={streak}
          rank={rank}
          onMenuClick={() => {
            if (window.matchMedia("(min-width: 1024px)").matches) {
              sidebar.toggleSidebar();
            } else {
              sidebar.openMobile();
            }
          }}
          onLogout={handleLogout}
        />
        <motion.main
          variants={pageTransition}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden"
        >
          <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </div>
        </motion.main>
      </div>

      <CommandPalette isOpen={commandOpen} onClose={() => setCommandOpen(false)} />
    </div>
  );
}

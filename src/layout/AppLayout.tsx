"use client";

import { Suspense, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import Header from "@/layout/Header";
import Sidebar from "@/layout/Sidebar";
import { CommandPalette } from "@/components/CommandPalette";
import { PageTransition } from "@/components/PageTransition";
import { PremiumCursor } from "@/components/PremiumCursor";
import { SmoothScroller } from "@/components/SmoothScroller";
import { OfflineBanner } from "@/components/OfflineBanner";
import { useSidebar } from "@/hooks/useSidebar";
import { authService } from "@/services/authService";
import { useGamification } from "@/context/GamificationContext";
import type { User } from "@/types";

// ── Dynamically import heavy components so they never affect SSR ──
const FloatingAIAssistant = dynamic(
  () =>
    import("@/components/FloatingAIAssistant").then(m => ({
      default: m.FloatingAIAssistant,
    })),
  { ssr: false }
);

// ── Full-screen spinner ───────────────────────────────────────
function FullSpinner() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-[#050816]"
      aria-label="Loading application"
      role="status"
    >
      <div className="relative">
        <div className="h-16 w-16 animate-spin rounded-full border-4 border-indigo-500/20 border-t-indigo-400" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-3.5 w-3.5 animate-pulse rounded-full bg-indigo-400" />
        </div>
      </div>
    </div>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router  = useRouter();
  const sidebar = useSidebar();
  const [user, setUser]       = useState<User | null>(null);
  const [ready, setReady]     = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const { xp, level, rank, streak } = useGamification();

  // ── Auth guard (client only, no SSR mismatch) ──────────────
  useEffect(() => {
    const token = authService.getToken();
    if (!token) {
      router.push("/login");
      return;
    }
    // Try stored user first for instant render
    const stored = authService.getStoredUser();
    if (stored) {
      setUser(stored);
      setReady(true);
    }
    // Refresh from server in background
    authService
      .getProfile()
      .then(u => { setUser(u); setReady(true); })
      .catch(() => router.push("/login"));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Cmd/Ctrl+K → command palette ──────────────────────────
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setCmdOpen(p => !p);
      }
    };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, []);

  if (!ready || !user) return <FullSpinner />;

  return (
    <>
      {/* These are purely client-side — no SSR involvement */}
      <PremiumCursor />
      <SmoothScroller />
      <OfflineBanner />

      <div className="relative flex h-screen overflow-hidden bg-[#050816] text-white">
        {/* Sidebar */}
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
          onLogout={() => authService.logout()}
        />

        {/* Main content column */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <Header
            user={user}
            xp={xp}
            streak={streak}
            rank={rank}
            onMenuClick={() => {
              if (typeof window !== "undefined" &&
                  window.matchMedia("(min-width:1024px)").matches) {
                sidebar.toggleSidebar();
              } else {
                sidebar.openMobile();
              }
            }}
            onLogout={() => authService.logout()}
            onOpenSearch={() => setCmdOpen(true)}
          />

          {/* Page content with transition */}
          <PageTransition>
            <main
              id="main-content"
              className="mx-auto w-full max-w-[1600px] overflow-y-auto px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
              style={{ height: "calc(100vh - 3.5rem)" }}
            >
              <Suspense fallback={
                <div className="flex h-64 items-center justify-center">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-400/20 border-t-indigo-400" />
                </div>
              }>
                {children}
              </Suspense>
            </main>
          </PageTransition>
        </div>

        {/* Overlays */}
        <CommandPalette isOpen={cmdOpen} onClose={() => setCmdOpen(false)} />

        {/* Floating AI — dynamically imported, never SSR'd */}
        <FloatingAIAssistant />
      </div>
    </>
  );
}

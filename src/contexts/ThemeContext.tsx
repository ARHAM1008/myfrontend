"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

// ─── All 14 supported themes ─────────────────────────────────
export const THEMES = [
  { id: "dark",        label: "Dark",         accent: "#3b82f6", bg: "#050816" },
  { id: "light",       label: "Light",        accent: "#2563eb", bg: "#f8fafc" },
  { id: "midnight",    label: "Midnight",     accent: "#58a6ff", bg: "#020408" },
  { id: "cyberpunk",   label: "Cyberpunk",    accent: "#ff00ff", bg: "#0a0015" },
  { id: "neon",        label: "Neon",         accent: "#39ff14", bg: "#000000" },
  { id: "purple",      label: "Purple",       accent: "#a855f7", bg: "#0d0a1a" },
  { id: "ocean",       label: "Ocean",        accent: "#0ea5e9", bg: "#020c18" },
  { id: "emerald",     label: "Emerald",      accent: "#10b981", bg: "#020f0a" },
  { id: "sunset",      label: "Sunset",       accent: "#f97316", bg: "#0f0500" },
  { id: "nord",        label: "Nord",         accent: "#88c0d0", bg: "#1a1f2e" },
  { id: "dracula",     label: "Dracula",      accent: "#bd93f9", bg: "#282a36" },
  { id: "github",      label: "GitHub",       accent: "#58a6ff", bg: "#0d1117" },
  { id: "tokyo-night", label: "Tokyo Night",  accent: "#7aa2f7", bg: "#1a1b26" },
  { id: "catppuccin",  label: "Catppuccin",   accent: "#cba6f7", bg: "#1e1e2e" },
] as const;

export type ThemeId = typeof THEMES[number]["id"];

interface ThemeCtx {
  theme: ThemeId;
  setTheme: (t: ThemeId) => void;
  isLight: boolean;
  themes: typeof THEMES;
}

const Ctx = createContext<ThemeCtx | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>("dark");

  // ── Restore from localStorage on mount ──────────────────────
  useEffect(() => {
    const saved = localStorage.getItem("cm_theme") as ThemeId | null;
    if (saved && THEMES.find(t => t.id === saved)) setThemeState(saved);
  }, []);

  // ── Apply theme to <html> ─────────────────────────────────────
  useEffect(() => {
    const html = document.documentElement;
    html.removeAttribute("data-theme");
    html.classList.remove("dark", "light");
    html.setAttribute("data-theme", theme);
    if (theme === "light") { html.classList.add("light"); }
    else                   { html.classList.add("dark");  }
    html.style.colorScheme = theme === "light" ? "light" : "dark";
    localStorage.setItem("cm_theme", theme);
  }, [theme]);

  // ── Listen for programmatic theme changes (e.g. AI assistant) ─
  useEffect(() => {
    const handler = (e: Event) => {
      const t = (e as CustomEvent<string>).detail as ThemeId;
      if (THEMES.find(th => th.id === t)) setThemeState(t);
    };
    window.addEventListener("cm:set-theme", handler);
    return () => window.removeEventListener("cm:set-theme", handler);
  }, []);

  const setTheme = (t: ThemeId) => setThemeState(t);
  const isLight = theme === "light";

  return (
    <Ctx.Provider value={{ theme, setTheme, isLight, themes: THEMES }}>
      {children}
    </Ctx.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}

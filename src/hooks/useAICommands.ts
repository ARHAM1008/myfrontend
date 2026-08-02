"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useTheme, type ThemeId } from "@/contexts/ThemeContext";
import { useToast } from "@/contexts/ToastContext";
import { authService } from "@/services/authService";

export interface AICommand {
  id: string;
  label: string;
  description?: string;
  category: "navigate" | "theme" | "action" | "ai";
  keywords: string;
  icon: string;
  run: () => void;
}

/** Normalise text for fuzzy matching */
function norm(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}

/** Score query against a command (higher = better match) */
export function scoreCommand(cmd: AICommand, query: string): number {
  if (!query) return 1;
  const q = norm(query);
  const label = norm(cmd.label);
  const kw    = norm(cmd.keywords);
  if (label === q) return 100;
  if (label.startsWith(q)) return 80;
  if (label.includes(q)) return 60;
  if (kw.includes(q)) return 40;
  // partial word match
  const words = q.split(" ").filter(Boolean);
  const matches = words.filter(w => label.includes(w) || kw.includes(w));
  return Math.round((matches.length / words.length) * 30);
}

export function useAICommands(onClose?: () => void) {
  const router = useRouter();
  const { setTheme } = useTheme();
  const { success } = useToast();

  const go = useCallback((path: string) => {
    router.push(path);
    onClose?.();
  }, [router, onClose]);

  const commands: AICommand[] = [
    // ── Navigation ────────────────────────────────────────────
    { id:"nav-dashboard",   label:"Dashboard",          description:"Go to main dashboard",       category:"navigate", keywords:"home overview stats xp",              icon:"🏠", run:()=>go("/dashboard") },
    { id:"nav-challenges",  label:"Challenge Library",  description:"Browse all challenges",       category:"navigate", keywords:"problems dsa system design browse",    icon:"📚", run:()=>go("/challenges") },
    { id:"nav-compiler",    label:"Online Compiler",    description:"Open the code compiler",      category:"navigate", keywords:"run code execute python javascript",   icon:"⚡", run:()=>go("/compiler") },
    { id:"nav-editor",      label:"Code Playground",    description:"Open the code editor",        category:"navigate", keywords:"editor playground code write",         icon:"🖊️", run:()=>go("/editor") },
    { id:"nav-chat",        label:"AI Chat",            description:"Chat with Groq AI",           category:"navigate", keywords:"groq llama chat assistant talk",       icon:"🤖", run:()=>go("/chat") },
    { id:"nav-agent",       label:"AI Coding Agent",    description:"Repository-aware AI agent",   category:"navigate", keywords:"agent cursor cline repo review",       icon:"🧠", run:()=>go("/agent") },
    { id:"nav-interview",   label:"Interview Practice", description:"Start an AI interview",       category:"navigate", keywords:"interview dsa system behavioral mock",  icon:"🎯", run:()=>go("/interview") },
    { id:"nav-analytics",   label:"Analytics",          description:"View your progress & stats",  category:"navigate", keywords:"stats charts progress heatmap",        icon:"📊", run:()=>go("/analytics") },
    { id:"nav-leaderboard", label:"Leaderboard",        description:"Global rankings",             category:"navigate", keywords:"rank top scores global",               icon:"🏆", run:()=>go("/leaderboard") },
    { id:"nav-history",     label:"History",            description:"Past interviews & sessions",  category:"navigate", keywords:"past completed sessions",              icon:"📜", run:()=>go("/history") },
    { id:"nav-profile",     label:"My Profile",         description:"View your profile",           category:"navigate", keywords:"profile account bio avatar",           icon:"👤", run:()=>go("/profile") },
    { id:"nav-settings",    label:"Settings",           description:"App settings",                category:"navigate", keywords:"preferences config options",           icon:"⚙️", run:()=>go("/profile#settings") },
    // ── Themes ────────────────────────────────────────────────
    { id:"theme-dark",         label:"Dark Theme",        description:"Switch to dark mode",        category:"theme",    keywords:"dark black night",                    icon:"🌙", run:()=>{ setTheme("dark");        success("Theme","Dark mode activated"); onClose?.(); } },
    { id:"theme-light",        label:"Light Theme",       description:"Switch to light mode",       category:"theme",    keywords:"light white day bright",              icon:"☀️", run:()=>{ setTheme("light");       success("Theme","Light mode activated"); onClose?.(); } },
    { id:"theme-cyberpunk",    label:"Cyberpunk Theme",   description:"Neon cyberpunk aesthetic",   category:"theme",    keywords:"cyber neon pink magenta",             icon:"🌆", run:()=>{ setTheme("cyberpunk");   success("Theme","Cyberpunk activated"); onClose?.(); } },
    { id:"theme-midnight",     label:"Midnight Theme",    description:"Deep midnight blue",          category:"theme",    keywords:"midnight blue deep dark",             icon:"🌃", run:()=>{ setTheme("midnight");    success("Theme","Midnight activated"); onClose?.(); } },
    { id:"theme-ocean",        label:"Ocean Theme",       description:"Ocean blue tones",            category:"theme",    keywords:"ocean sea blue water",                icon:"🌊", run:()=>{ setTheme("ocean");       success("Theme","Ocean activated"); onClose?.(); } },
    { id:"theme-emerald",      label:"Emerald Theme",     description:"Green emerald tones",         category:"theme",    keywords:"emerald green forest",                icon:"🌿", run:()=>{ setTheme("emerald");     success("Theme","Emerald activated"); onClose?.(); } },
    { id:"theme-purple",       label:"Purple Theme",      description:"Purple accent theme",         category:"theme",    keywords:"purple violet lavender",              icon:"💜", run:()=>{ setTheme("purple");      success("Theme","Purple activated"); onClose?.(); } },
    { id:"theme-dracula",      label:"Dracula Theme",     description:"Classic Dracula colors",      category:"theme",    keywords:"dracula vampire red purple",          icon:"🧛", run:()=>{ setTheme("dracula");     success("Theme","Dracula activated"); onClose?.(); } },
    { id:"theme-nord",         label:"Nord Theme",        description:"Nordic cold tones",           category:"theme",    keywords:"nord nordic cold grey blue",          icon:"❄️", run:()=>{ setTheme("nord");        success("Theme","Nord activated"); onClose?.(); } },
    { id:"theme-tokyo-night",  label:"Tokyo Night Theme", description:"Tokyo Night style",           category:"theme",    keywords:"tokyo night japan anime",             icon:"🗼", run:()=>{ setTheme("tokyo-night"); success("Theme","Tokyo Night activated"); onClose?.(); } },
    { id:"theme-github",       label:"GitHub Theme",      description:"GitHub dark style",           category:"theme",    keywords:"github dark developer",               icon:"🐙", run:()=>{ setTheme("github");      success("Theme","GitHub activated"); onClose?.(); } },
    { id:"theme-catppuccin",   label:"Catppuccin Theme",  description:"Catppuccin mocha",            category:"theme",    keywords:"catppuccin mocha latte pastel",       icon:"🐱", run:()=>{ setTheme("catppuccin");  success("Theme","Catppuccin activated"); onClose?.(); } },
    { id:"theme-sunset",       label:"Sunset Theme",      description:"Warm sunset tones",           category:"theme",    keywords:"sunset warm orange red",              icon:"🌅", run:()=>{ setTheme("sunset");      success("Theme","Sunset activated"); onClose?.(); } },
    // ── Actions ───────────────────────────────────────────────
    { id:"act-logout", label:"Logout", description:"Sign out of your account", category:"action", keywords:"sign out exit leave", icon:"🚪", run:()=>{ onClose?.(); authService.logout(); } },
    { id:"act-start-interview", label:"Start Interview", description:"Jump straight into an AI interview", category:"action", keywords:"interview start begin now", icon:"🎯", run:()=>go("/interview") },
    { id:"act-run-code", label:"Run Code", description:"Go to compiler and run code", category:"action", keywords:"run execute compile code", icon:"▶️", run:()=>go("/compiler") },
    { id:"act-new-chat", label:"New AI Chat", description:"Open a fresh AI conversation", category:"action", keywords:"new chat message ai fresh", icon:"💬", run:()=>go("/chat") },
    { id:"act-ai-agent", label:"Open AI Agent", description:"Open repository-aware agent", category:"action", keywords:"agent repo review analyze", icon:"🤖", run:()=>go("/agent") },
  ];

  const search = useCallback((query: string): AICommand[] => {
    if (!query.trim()) return commands;
    return commands
      .map(cmd => ({ cmd, score: scoreCommand(cmd, query) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .map(({ cmd }) => cmd);
  }, [commands]);

  return { commands, search };
}

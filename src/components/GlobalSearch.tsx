"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  ArrowRight, BookOpen, Clock, Hash, Search, X,
  SquareTerminal, MessageSquare, BarChart3, Trophy,
  TrendingUp, Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAICommands, scoreCommand } from "@/hooks/useAICommands";

const RECENT_KEY = "cm_search_recent";
function getRecent(): string[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]"); } catch { return []; }
}
function saveRecent(q: string) {
  if (!q.trim()) return;
  const prev = getRecent().filter(r => r !== q);
  localStorage.setItem(RECENT_KEY, JSON.stringify([q, ...prev].slice(0, 8)));
}

// Static searchable pages catalogue
const PAGES = [
  { id: "dashboard",   label: "Dashboard",          path: "/dashboard",   icon: Hash,          keywords: "home overview xp streak level" },
  { id: "challenges",  label: "Challenge Library",  path: "/challenges",  icon: BookOpen,       keywords: "problems dsa system design browse" },
  { id: "compiler",    label: "Online Compiler",    path: "/compiler",    icon: SquareTerminal, keywords: "run code execute python js" },
  { id: "chat",        label: "AI Chat",            path: "/chat",        icon: MessageSquare,  keywords: "groq llama assistant talk ai" },
  { id: "interview",   label: "Interview Practice", path: "/interview",   icon: Sparkles,       keywords: "mock dsa behavioral frontend" },
  { id: "analytics",   label: "Analytics",          path: "/analytics",   icon: BarChart3,      keywords: "stats charts progress heatmap" },
  { id: "leaderboard", label: "Leaderboard",        path: "/leaderboard", icon: Trophy,         keywords: "rank global top scores" },
];

const POPULAR = ["system design", "binary search", "open compiler", "change theme", "my progress", "start interview"];

// Highlight matched substring
function Highlight({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <span>{text}</span>;
  const idx  = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx < 0) return <span>{text}</span>;
  return (
    <span>
      {text.slice(0, idx)}
      <mark className="bg-indigo-400/30 text-indigo-200 rounded px-0.5">{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </span>
  );
}

interface SearchResult {
  id:       string;
  label:    string;
  subtitle?: string;
  path?:    string;
  icon:     React.ElementType;
  score:    number;
  action?:  () => void;
}

interface Props { isOpen: boolean; onClose: () => void; }

export function GlobalSearch({ isOpen, onClose }: Props) {
  const [query,    setQuery]    = useState("");
  const [selected, setSelected] = useState(0);
  const [recent,   setRecent]   = useState<string[]>([]);
  const router    = useRouter();
  const inputRef  = useRef<HTMLInputElement>(null);
  const listRef   = useRef<HTMLDivElement>(null);

  const { commands } = useAICommands(onClose);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelected(0);
      setRecent(getRecent());
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isOpen]);

  useEffect(() => { setSelected(0); }, [query]);

  // Scroll selected into view
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-sidx="${selected}"]`) as HTMLElement | null;
    el?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  const results: SearchResult[] = (() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const out: SearchResult[] = [];

    // Pages
    PAGES.forEach(p => {
      const score = (() => {
        if (p.label.toLowerCase().includes(q)) return 80;
        if (p.keywords.toLowerCase().includes(q)) return 50;
        return 0;
      })();
      if (score) out.push({ id: `page-${p.id}`, label: p.label, subtitle: p.path, path: p.path, icon: p.icon, score });
    });

    // AI Commands
    commands.forEach(cmd => {
      const score = scoreCommand(cmd, query);
      if (score > 0) {
        out.push({
          id:       `cmd-${cmd.id}`,
          label:    cmd.label,
          subtitle: cmd.description,
          icon:     TrendingUp,
          score,
          action:   cmd.run,
        });
      }
    });

    return out.sort((a, b) => b.score - a.score).slice(0, 12);
  })();

  const goResult = (r: SearchResult) => {
    saveRecent(query || r.label);
    setRecent(getRecent());
    if (r.action) { r.action(); }
    else if (r.path) { router.push(r.path); }
    onClose();
  };

  const handleKey = useCallback((e: KeyboardEvent) => {
    if (e.key === "ArrowDown")  { e.preventDefault(); setSelected(p => Math.min(p + 1, results.length - 1)); }
    if (e.key === "ArrowUp")    { e.preventDefault(); setSelected(p => Math.max(p - 1, 0)); }
    if (e.key === "Enter")      { e.preventDefault(); if (results[selected]) goResult(results[selected]); }
    if (e.key === "Escape")     { onClose(); }
  }, [results, selected, onClose]); // goResult is stable (uses router which is stable)

  useEffect(() => {
    if (!isOpen) return;
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, handleKey]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[180] flex items-start justify-center px-4 pt-[10vh]" role="dialog" aria-modal aria-label="Global search">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />
          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0,   scale: 1 }}
            exit={{    opacity: 0, y: -12, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 340, damping: 28 }}
            className="relative w-full max-w-[600px] overflow-hidden rounded-2xl border border-white/[0.1] bg-[#07091d]/97 shadow-2xl backdrop-blur-3xl"
          >
            {/* Input */}
            <div className="flex items-center gap-3 border-b border-white/[0.07] px-4 py-3.5">
              <Search className="h-5 w-5 shrink-0 text-slate-500" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search pages, challenges, commands…"
                className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 outline-none"
                autoComplete="off"
                spellCheck={false}
              />
              {query && (
                <button onClick={() => setQuery("")} className="text-slate-600 hover:text-slate-300 transition-colors">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <kbd className="rounded border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[10px] font-bold text-slate-500">ESC</kbd>
            </div>

            {/* Body */}
            <div ref={listRef} className="max-h-[420px] overflow-y-auto scrollbar-hide">
              {!query ? (
                <div className="p-4 space-y-4">
                  {/* Recent */}
                  {recent.length > 0 && (
                    <div>
                      <p className="mb-2 text-[9px] font-black uppercase tracking-widest text-slate-600">Recent Searches</p>
                      <div className="flex flex-wrap gap-1.5">
                        {recent.map(r => (
                          <button key={r} onClick={() => setQuery(r)}
                            className="flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 text-xs text-slate-400 hover:text-white hover:bg-white/[0.07] transition-all">
                            <Clock className="h-3 w-3" />{r}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {/* Popular */}
                  <div>
                    <p className="mb-2 text-[9px] font-black uppercase tracking-widest text-slate-600">Popular Searches</p>
                    <div className="flex flex-wrap gap-1.5">
                      {POPULAR.map(p => (
                        <button key={p} onClick={() => setQuery(p)}
                          className="flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 text-xs text-slate-400 hover:text-white hover:bg-white/[0.07] transition-all">
                          <TrendingUp className="h-3 w-3 text-cyan-500" />{p}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : results.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-600">No results for "{query}"</p>
              ) : (
                <div className="py-2">
                  {results.map((r, i) => {
                    const Icon   = r.icon;
                    const active = selected === i;
                    return (
                      <button
                        key={r.id}
                        data-sidx={i}
                        onClick={() => goResult(r)}
                        onMouseEnter={() => setSelected(i)}
                        className={cn(
                          "flex w-full items-center gap-3 px-4 py-2.5 text-sm transition-all",
                          active ? "bg-gradient-to-r from-indigo-500/15 to-cyan-500/10 text-white" : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                        )}
                      >
                        <Icon className={cn("h-4 w-4 shrink-0", active ? "text-cyan-400" : "text-slate-600")} />
                        <div className="min-w-0 flex-1 text-left">
                          <span className={cn("block text-sm font-semibold", active ? "text-white" : "text-slate-300")}>
                            <Highlight text={r.label} query={query} />
                          </span>
                          {r.subtitle && (
                            <span className="block text-[10px] text-slate-600 truncate">{r.subtitle}</span>
                          )}
                        </div>
                        {active && <ArrowRight className="h-3.5 w-3.5 shrink-0 text-cyan-400" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-white/[0.06] px-4 py-2 text-[10px] text-slate-600">
              <span>{results.length > 0 ? `${results.length} results` : "Start typing to search"}</span>
              <div className="flex items-center gap-2">
                {[["↑↓","Navigate"],["↵","Open"]].map(([k,l]) => (
                  <span key={k} className="flex items-center gap-1">
                    <kbd className="rounded border border-white/10 bg-white/[0.05] px-1.5 py-0.5 font-bold text-slate-600">{k}</kbd>{l}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

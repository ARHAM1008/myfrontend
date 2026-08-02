"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ArrowRight, Clock, Command, Keyboard, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAICommands, type AICommand } from "@/hooks/useAICommands";

const CATEGORY_ORDER = ["navigate", "action", "theme", "ai"];
const CATEGORY_LABEL: Record<string, string> = {
  navigate: "Navigation",
  action:   "Actions",
  theme:    "Themes",
  ai:       "AI",
};

const RECENT_KEY = "cm_cmd_recent";
function getRecent(): string[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]"); } catch { return []; }
}
function saveRecent(id: string) {
  if (typeof window === "undefined") return;
  const prev = getRecent().filter(r => r !== id);
  localStorage.setItem(RECENT_KEY, JSON.stringify([id, ...prev].slice(0, 6)));
}

interface Props { isOpen: boolean; onClose: () => void; }

export function CommandPalette({ isOpen, onClose }: Props) {
  const [query,     setQuery]     = useState("");
  const [selected,  setSelected]  = useState(0);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef  = useRef<HTMLDivElement>(null);

  const { commands, search } = useAICommands(onClose);

  // results
  const results: AICommand[] = query.trim()
    ? search(query)
    : (() => {
        const recent  = recentIds.map(id => commands.find(c => c.id === id)).filter(Boolean) as AICommand[];
        const others  = commands.filter(c => !recentIds.includes(c.id));
        return [...recent, ...others];
      })();

  const grouped = CATEGORY_ORDER.reduce<Record<string, AICommand[]>>((acc, cat) => {
    const items = results.filter(c => c.category === cat);
    if (items.length) acc[cat] = items;
    return acc;
  }, {});

  const flat = CATEGORY_ORDER.flatMap(cat => grouped[cat] ?? []);

  // lifecycle
  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelected(0);
      setRecentIds(getRecent());
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isOpen]);

  useEffect(() => { setSelected(0); }, [query]);

  // scroll selected item into view
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${selected}"]`) as HTMLElement | null;
    el?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  const run = useCallback((cmd: AICommand) => {
    saveRecent(cmd.id);
    cmd.run();
    onClose();
  }, [onClose]);

  // keyboard
  const handleKey = useCallback((e: KeyboardEvent) => {
    if (e.key === "ArrowDown")  { e.preventDefault(); setSelected(p => Math.min(p + 1, flat.length - 1)); }
    if (e.key === "ArrowUp")    { e.preventDefault(); setSelected(p => Math.max(p - 1, 0)); }
    if (e.key === "Enter")      { e.preventDefault(); flat[selected] && run(flat[selected]); }
    if (e.key === "Escape")     { onClose(); }
  }, [flat, selected, run, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, handleKey]);

  let globalIdx = -1;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-start justify-center px-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Command palette">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -16 }}
            animate={{ opacity: 1, scale: 1,    y: 0 }}
            exit={{    opacity: 0, scale: 0.96, y: -16 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="relative w-full max-w-[580px] overflow-hidden rounded-2xl border border-white/[0.1] bg-[#08091c]/97 shadow-2xl backdrop-blur-3xl"
          >
            {/* Search row */}
            <div className="flex items-center gap-3 border-b border-white/[0.07] px-4 py-3.5">
              <Search className="h-4.5 w-4.5 shrink-0 text-slate-500" aria-hidden />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search commands, pages, themes…"
                className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 outline-none"
                aria-label="Command search"
                autoComplete="off"
                spellCheck={false}
              />
              {query && (
                <button onClick={() => setQuery("")} className="text-slate-600 hover:text-slate-300 transition-colors" aria-label="Clear search">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <kbd className="rounded-md border border-white/10 bg-white/[0.055] px-2 py-0.5 text-[10px] font-bold text-slate-500">ESC</kbd>
            </div>

            {/* Results */}
            <div ref={listRef} className="max-h-[400px] overflow-y-auto scrollbar-hide py-2">
              {flat.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-600">No results for "{query}"</p>
              ) : (
                Object.entries(grouped).map(([cat, items]) => (
                  <div key={cat} className="mb-1">
                    <p className="px-4 pb-1 pt-2 text-[9px] font-black uppercase tracking-widest text-slate-600">
                      {!query && cat === "navigate" && recentIds.some(id => items.find(c => c.id === id))
                        ? "Recent & Navigation" : CATEGORY_LABEL[cat] ?? cat}
                    </p>
                    {items.map(cmd => {
                      globalIdx++;
                      const idx = globalIdx;
                      const active = selected === idx;
                      return (
                        <button
                          key={cmd.id}
                          data-idx={idx}
                          onClick={() => run(cmd)}
                          onMouseEnter={() => setSelected(idx)}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-xl mx-2 px-3 py-2.5 text-sm transition-all",
                            "w-[calc(100%-16px)]",
                            active
                              ? "bg-gradient-to-r from-indigo-500/18 to-cyan-500/12 text-white"
                              : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                          )}
                          aria-selected={active}
                        >
                          <span className="text-base leading-none w-5 text-center shrink-0" aria-hidden>{cmd.icon}</span>
                          <div className="min-w-0 flex-1 text-left">
                            <span className={cn("block text-sm font-semibold leading-tight",
                              active ? "text-white" : "text-slate-300")}>{cmd.label}</span>
                            {cmd.description && (
                              <span className="block text-[10px] text-slate-500 truncate">{cmd.description}</span>
                            )}
                          </div>
                          {active && <ArrowRight className="h-3.5 w-3.5 shrink-0 text-cyan-400" aria-hidden />}
                          {!query && recentIds.includes(cmd.id) && !active && (
                            <Clock className="h-3 w-3 shrink-0 text-slate-700" aria-hidden />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-white/[0.06] px-4 py-2 text-[10px] text-slate-600">
              <div className="flex items-center gap-3">
                {[["↑↓","Navigate"],["↵","Select"],["Esc","Close"]].map(([key, label]) => (
                  <span key={key} className="flex items-center gap-1">
                    <kbd className="rounded border border-white/10 bg-white/[0.05] px-1.5 py-0.5 font-bold text-slate-500">{key}</kbd>
                    {label}
                  </span>
                ))}
              </div>
              <span className="flex items-center gap-1 text-slate-700">
                <Command className="h-2.5 w-2.5" /> K
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

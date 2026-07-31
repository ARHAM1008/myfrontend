"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Search, LayoutDashboard, BookOpen, Code2, History,
  BarChart3, UserCircle, Settings, Trophy, SquareTerminal,
  Home, LogOut, Sun, Moon, Monitor, ArrowRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/contexts/ThemeContext";

interface CommandItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  category: string;
  action: () => void;
  keywords?: string;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const { setTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const commands: CommandItem[] = [
    { id: "home", label: "Go to Home", icon: <Home className="w-4 h-4" />, category: "Navigation", action: () => { router.push("/"); onClose(); } },
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-4 h-4" />, category: "Navigation", action: () => { router.push("/dashboard"); onClose(); } },
    { id: "challenges", label: "Challenges", icon: <BookOpen className="w-4 h-4" />, category: "Navigation", action: () => { router.push("/challenges"); onClose(); } },
    { id: "editor", label: "Code Playground", icon: <Code2 className="w-4 h-4" />, category: "Navigation", action: () => { router.push("/editor"); onClose(); } },
    { id: "compiler", label: "Compiler", icon: <SquareTerminal className="w-4 h-4" />, category: "Navigation", action: () => { router.push("/compiler"); onClose(); } },
    { id: "history", label: "History", icon: <History className="w-4 h-4" />, category: "Navigation", action: () => { router.push("/history"); onClose(); } },
    { id: "analytics", label: "Analytics", icon: <BarChart3 className="w-4 h-4" />, category: "Navigation", action: () => { router.push("/analytics"); onClose(); } },
    { id: "leaderboard", label: "Leaderboard", icon: <Trophy className="w-4 h-4" />, category: "Navigation", action: () => { router.push("/analytics#leaderboard"); onClose(); } },
    { id: "profile", label: "Profile", icon: <UserCircle className="w-4 h-4" />, category: "Navigation", action: () => { router.push("/profile"); onClose(); } },
    { id: "settings", label: "Settings", icon: <Settings className="w-4 h-4" />, category: "Navigation", action: () => { router.push("/profile#settings"); onClose(); } },
    { id: "theme-dark", label: "Dark Theme", icon: <Moon className="w-4 h-4" />, category: "Settings", action: () => { setTheme("dark"); onClose(); } },
    { id: "theme-light", label: "Light Theme", icon: <Sun className="w-4 h-4" />, category: "Settings", action: () => { setTheme("light"); onClose(); } },
    { id: "theme-system", label: "System Theme", icon: <Monitor className="w-4 h-4" />, category: "Settings", action: () => { setTheme("system"); onClose(); } },
  ];

  const filtered = commands.filter((cmd) => {
    const q = query.toLowerCase();
    return (
      cmd.label.toLowerCase().includes(q) ||
      cmd.category.toLowerCase().includes(q) ||
      cmd.keywords?.toLowerCase().includes(q)
    );
  });

  const grouped = filtered.reduce((acc, cmd) => {
    if (!acc[cmd.category]) acc[cmd.category] = [];
    acc[cmd.category].push(cmd);
    return acc;
  }, {} as Record<string, CommandItem[]>);

  const flatFiltered = filtered;

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, flatFiltered.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        flatFiltered[selectedIndex]?.action();
      } else if (e.key === "Escape") {
        onClose();
      }
    },
    [flatFiltered, selectedIndex, onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen, handleKeyDown]);

  useEffect(() => {
    if (listRef.current) {
      const selected = listRef.current.children[selectedIndex] as HTMLElement;
      selected?.scrollIntoView({ block: "nearest" });
    }
  }, [selectedIndex]);

  let runningIndex = -1;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[95] flex items-start justify-center p-4 pt-[15vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="relative w-full max-w-xl rounded-2xl border border-white/10 bg-[#0a0d1a]/95 backdrop-blur-2xl shadow-2xl overflow-hidden"
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
              <Search className="w-5 h-5 text-slate-500" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search commands, pages, settings..."
                className="flex-1 bg-transparent border-none outline-none text-white text-sm placeholder:text-slate-500"
              />
              <kbd className="rounded-md border border-white/10 bg-white/[0.055] px-2 py-0.5 text-[10px] font-bold text-slate-400">
                ESC
              </kbd>
            </div>

            {/* Results */}
            <div ref={listRef} className="max-h-[400px] overflow-y-auto p-2">
              {flatFiltered.length === 0 ? (
                <div className="py-12 text-center text-slate-500 text-sm">
                  No results found for "{query}"
                </div>
              ) : (
                Object.entries(grouped).map(([category, items]) => (
                  <div key={category} className="mb-2">
                    <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      {category}
                    </p>
                    {items.map((cmd) => {
                      runningIndex++;
                      const idx = runningIndex;
                      return (
                        <button
                          key={cmd.id}
                          onClick={cmd.action}
                          onMouseEnter={() => setSelectedIndex(idx)}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                            selectedIndex === idx
                              ? "bg-gradient-to-r from-indigo-500/15 to-cyan-500/15 text-white"
                              : "text-slate-300 hover:bg-white/[0.04]"
                          )}
                        >
                          <span className={cn(
                            "shrink-0",
                            selectedIndex === idx ? "text-cyan-400" : "text-slate-500"
                          )}>
                            {cmd.icon}
                          </span>
                          <span className="flex-1 text-left">{cmd.label}</span>
                          {selectedIndex === idx && <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-white/10 px-4 py-2.5 text-[10px] text-slate-500">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <kbd className="rounded border border-white/10 bg-white/[0.055] px-1.5 py-0.5 font-bold">↑↓</kbd>
                  Navigate
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="rounded border border-white/10 bg-white/[0.055] px-1.5 py-0.5 font-bold">↵</kbd>
                  Select
                </span>
              </div>
              <span>CodeMentor</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
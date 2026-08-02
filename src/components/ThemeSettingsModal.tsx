"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Palette, X } from "lucide-react";
import { THEMES, useTheme, type ThemeId } from "@/contexts/ThemeContext";
import { cn } from "@/lib/utils";

interface Props { open: boolean; onClose: () => void; }

export function ThemeSettingsModal({ open, onClose }: Props) {
  const { theme, setTheme } = useTheme();

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
          />
          {/* Panel */}
          <motion.div
            className="fixed inset-x-4 bottom-4 z-[201] mx-auto max-w-lg rounded-3xl border border-white/10 bg-[#0a0e1a]/95 p-6 shadow-2xl backdrop-blur-2xl sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-full"
            initial={{ opacity: 0, y: 40, scale: .95 }}
            animate={{ opacity: 1, y: 0,  scale: 1 }}
            exit={{    opacity: 0, y: 40, scale: .95 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)]/20">
                  <Palette className="h-4 w-4 text-[var(--accent)]" />
                </div>
                <div>
                  <p className="text-sm font-black text-white">Theme</p>
                  <p className="text-[10px] text-slate-500">Choose your vibe</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-400 hover:text-white transition-colors"
                aria-label="Close theme picker"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
              {THEMES.map(t => {
                const active = theme === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => { setTheme(t.id as ThemeId); onClose(); }}
                    title={t.label}
                    className={cn(
                      "group relative flex flex-col items-center gap-1.5 rounded-2xl border p-2 transition-all",
                      active ? "border-[var(--accent)]/60 bg-[var(--accent)]/10" : "border-white/5 bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.06]"
                    )}
                  >
                    {/* Colour swatch */}
                    <div className="relative flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: t.bg, border: `2px solid ${t.accent}40` }}>
                      <div className="h-4 w-4 rounded-full" style={{ background: t.accent, boxShadow: `0 0 8px ${t.accent}90` }} />
                      {active && (
                        <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/40">
                          <Check className="h-3.5 w-3.5 text-white" />
                        </div>
                      )}
                    </div>
                    <span className={cn("text-[9px] font-bold leading-none truncate w-full text-center", active ? "text-white" : "text-slate-500 group-hover:text-slate-300")}>
                      {t.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="mt-4 text-center text-[10px] text-slate-600">Theme is saved automatically and persists across sessions.</p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, AlertTriangle, CheckCircle, Info, Loader2, X } from "lucide-react";

type ToastType = "success" | "error" | "warning" | "info" | "loading";

interface Toast {
  id:        string;
  type:      ToastType;
  title:     string;
  message?:  string;
  duration?: number;
  action?:   { label: string; onClick: () => void };
}

interface ToastCtx {
  toasts:       Toast[];
  toast:        (t: Omit<Toast, "id">) => string;
  dismissToast: (id: string) => void;
  success:      (title: string, message?: string) => string;
  error:        (title: string, message?: string) => string;
  warning:      (title: string, message?: string) => string;
  info:         (title: string, message?: string) => string;
  loading:      (title: string, message?: string) => string;
}

const Ctx = createContext<ToastCtx | undefined>(undefined);

const ICON  = { success: CheckCircle, error: AlertCircle, warning: AlertTriangle, info: Info, loading: Loader2 };
const COLOR = {
  success: { border: "rgba(16,185,129,.35)",  bg: "rgba(16,185,129,.12)",  text: "#34d399", bar: "#10b981" },
  error:   { border: "rgba(239,68,68,.35)",   bg: "rgba(239,68,68,.12)",   text: "#f87171", bar: "#ef4444" },
  warning: { border: "rgba(245,158,11,.35)",  bg: "rgba(245,158,11,.12)",  text: "#fbbf24", bar: "#f59e0b" },
  info:    { border: "rgba(59,130,246,.35)",  bg: "rgba(59,130,246,.12)",  text: "#60a5fa", bar: "#3b82f6" },
  loading: { border: "rgba(139,92,246,.35)",  bg: "rgba(139,92,246,.12)",  text: "#a78bfa", bar: "#8b5cf6" },
};

/* Auto-close progress bar */
function ProgressBar({ duration, color }: { duration: number; color: string }) {
  return (
    <motion.div
      className="absolute bottom-0 left-0 h-0.5 rounded-full"
      style={{ background: color }}
      initial={{ width: "100%" }}
      animate={{ width: "0%" }}
      transition={{ duration: duration / 1000, ease: "linear" }}
    />
  );
}

function ToastItem({ t, onDismiss }: { t: Toast; onDismiss: () => void }) {
  const c    = COLOR[t.type];
  const Icon = ICON[t.type];
  const dur  = t.duration ?? 4000;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 80, scale: 0.92 }}
      animate={{ opacity: 1, x: 0,  scale: 1 }}
      exit={{    opacity: 0, x: 80, scale: 0.9  }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className="relative flex items-start gap-3 rounded-2xl border p-4 shadow-2xl backdrop-blur-2xl overflow-hidden min-w-[300px] max-w-[400px] pointer-events-auto"
      style={{ borderColor: c.border, background: `rgba(10,14,34,.9)` }}
      role="alert"
      aria-live="assertive"
    >
      {/* colour accent strip */}
      <div className="absolute left-0 top-3 bottom-3 w-0.5 rounded-r-full" style={{ background: c.bar }} />

      <div className="ml-2 shrink-0 mt-0.5" style={{ color: c.text }}>
        <Icon className={`w-4.5 h-4.5 ${t.type === "loading" ? "animate-spin" : ""}`} />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-white">{t.title}</p>
        {t.message && <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{t.message}</p>}
        {t.action && (
          <button
            onClick={() => { t.action!.onClick(); onDismiss(); }}
            className="mt-1.5 text-xs font-bold underline underline-offset-2"
            style={{ color: c.text }}
          >
            {t.action.label}
          </button>
        )}
      </div>

      <button
        onClick={onDismiss}
        className="shrink-0 text-slate-500 hover:text-white transition-colors"
        aria-label="Dismiss"
      >
        <X className="w-4 h-4" />
      </button>

      {/* Progress bar for timed toasts */}
      {t.type !== "loading" && dur > 0 && <ProgressBar duration={dur} color={c.bar} />}
    </motion.div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const addToast = useCallback((t: Omit<Toast, "id">): string => {
    const id = crypto.randomUUID?.() ?? Math.random().toString(36).slice(2);
    setToasts(prev => [...prev.slice(-4), { ...t, id }]); // max 5 visible
    const dur = t.duration ?? 4000;
    if (t.type !== "loading" && dur > 0) setTimeout(() => dismissToast(id), dur + 300);
    return id;
  }, [dismissToast]);

  const success = useCallback((title: string, message?: string) => addToast({ type: "success", title, message }), [addToast]);
  const error   = useCallback((title: string, message?: string) => addToast({ type: "error",   title, message }), [addToast]);
  const warning = useCallback((title: string, message?: string) => addToast({ type: "warning", title, message }), [addToast]);
  const info    = useCallback((title: string, message?: string) => addToast({ type: "info",    title, message }), [addToast]);
  const loading = useCallback((title: string, message?: string) => addToast({ type: "loading", title, message }), [addToast]);

  return (
    <Ctx.Provider value={{ toasts, toast: addToast, dismissToast, success, error, warning, info, loading }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none" aria-live="polite">
        <AnimatePresence mode="popLayout">
          {toasts.map(t => <ToastItem key={t.id} t={t} onDismiss={() => dismissToast(t.id)} />)}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}

export function useToast() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useToast must be inside ToastProvider");
  return ctx;
}

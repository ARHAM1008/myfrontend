"use client";

import React, { useRef, useState, useCallback } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { Loader2, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "gradient" | "glow";
export type ButtonSize    = "xs" | "sm" | "md" | "lg" | "xl";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:   ButtonVariant;
  size?:      ButtonSize;
  loading?:   boolean;
  success?:   boolean;
  icon?:      React.ReactNode;
  iconRight?: React.ReactNode;
  fullWidth?: boolean;
  magnetic?:  boolean;
  as?: "button" | "a";
  href?: string;
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary:   "bg-[var(--accent)] text-white hover:brightness-110 shadow-lg shadow-[var(--accent)]/20 border border-[var(--accent)]/30",
  secondary: "bg-white/10 text-white hover:bg-white/15 border border-white/10",
  outline:   "bg-transparent text-slate-300 hover:text-white border border-white/10 hover:border-white/25",
  ghost:     "bg-transparent text-slate-400 hover:text-white hover:bg-white/5",
  danger:    "bg-red-600/20 text-red-300 hover:bg-red-600/30 border border-red-500/20",
  gradient:  "bg-gradient-to-r from-[var(--accent)] via-[var(--accent-2)] to-[var(--accent-3)] text-white shadow-lg border border-white/10",
  glow:      "bg-gradient-to-r from-[var(--accent)] to-[var(--accent-2)] text-white shadow-lg animate-pulse-glow border border-[var(--accent)]/30",
};

const SIZES: Record<ButtonSize, string> = {
  xs: "px-2.5 py-1.5 text-xs  rounded-lg  gap-1.5 h-7",
  sm: "px-3.5 py-2   text-sm  rounded-xl  gap-2   h-8",
  md: "px-5   py-2.5 text-sm  rounded-xl  gap-2   h-10",
  lg: "px-6   py-3   text-base rounded-xl  gap-2.5 h-11",
  xl: "px-8   py-4   text-lg  rounded-2xl gap-3   h-14",
};

// ─── Ripple hook ─────────────────────────────────────────────
function useRipple() {
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number; size: number }[]>([]);

  const addRipple = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const btn = e.currentTarget.getBoundingClientRect();
    const size = Math.max(btn.width, btn.height) * 2;
    const x = e.clientX - btn.left - size / 2;
    const y = e.clientY - btn.top  - size / 2;
    const id = Date.now();
    setRipples(prev => [...prev, { id, x, y, size }]);
    setTimeout(() => setRipples(prev => prev.filter(r => r.id !== id)), 550);
  }, []);

  return { ripples, addRipple };
}

// ─── Magnetic hook ───────────────────────────────────────────
function useMagnetic(strength = 0.35) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 400, damping: 28 });
  const sy = useSpring(y, { stiffness: 400, damping: 28 });

  const onMove = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top  + r.height / 2;
    x.set((e.clientX - cx) * strength);
    y.set((e.clientY - cy) * strength);
  };
  const onLeave = () => { x.set(0); y.set(0); };

  return { sx, sy, onMove, onLeave };
}

export function Button({
  variant   = "primary",
  size      = "md",
  loading   = false,
  success   = false,
  icon,
  iconRight,
  fullWidth = false,
  magnetic  = false,
  className,
  disabled,
  children,
  onClick,
  as = "button",
  href,
  ...props
}: ButtonProps) {
  const { ripples, addRipple } = useRipple();
  const mag = useMagnetic();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    addRipple(e);
    onClick?.(e);
  };

  const base = cn(
    "btn-ripple relative inline-flex items-center justify-center font-bold",
    "transition-all duration-200 select-none overflow-hidden",
    "focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2",
    "disabled:opacity-50 disabled:cursor-not-allowed",
    VARIANTS[variant],
    SIZES[size],
    fullWidth && "w-full",
    className
  );

  const inner = (
    <>
      {ripples.map(r => (
        <span
          key={r.id}
          className="ripple"
          style={{ left: r.x, top: r.y, width: r.size, height: r.size }}
        />
      ))}
      {loading ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : success ? <Check className="w-4 h-4 shrink-0" /> : icon}
      {children}
      {!loading && !success && iconRight}
    </>
  );

  if (as === "a" && href) {
    return (
      <motion.a href={href} className={base} style={magnetic ? { x: mag.sx, y: mag.sy } : undefined}
        onMouseMove={magnetic ? mag.onMove : undefined}
        onMouseLeave={magnetic ? mag.onLeave : undefined}
        whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
      >
        {inner}
      </motion.a>
    );
  }

  return (
    <motion.button
      className={base}
      disabled={disabled || loading}
      onClick={handleClick}
      style={magnetic ? { x: mag.sx, y: mag.sy } : undefined}
      onMouseMove={magnetic ? mag.onMove : undefined}
      onMouseLeave={magnetic ? mag.onLeave : undefined}
      whileHover={disabled ? undefined : { scale: 1.03 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      data-cursor={typeof children === "string" ? children : undefined}
      {...(props as any)}
    >
      {inner}
    </motion.button>
  );
}

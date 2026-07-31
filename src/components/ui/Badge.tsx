"use client";

import React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "primary" | "success" | "warning" | "danger" | "info" | "gradient";
type BadgeSize = "sm" | "md" | "lg";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  className?: string;
  dot?: boolean;
  removable?: boolean;
  onRemove?: () => void;
}

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  default: "bg-white/10 text-slate-300 border-white/10",
  primary: "bg-[#3B82F6]/15 text-[#3B82F6] border-[#3B82F6]/25",
  success: "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/25",
  warning: "bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/25",
  danger: "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/25",
  info: "bg-[#06B6D4]/15 text-[#06B6D4] border-[#06B6D4]/25",
  gradient: "bg-gradient-to-r from-[#3B82F6]/20 via-[#06B6D4]/20 to-[#8B5CF6]/20 text-cyan-200 border-[#3B82F6]/20",
};

const SIZE_STYLES: Record<BadgeSize, string> = {
  sm: "px-2 py-0.5 text-[10px]",
  md: "px-2.5 py-1 text-xs",
  lg: "px-3 py-1.5 text-sm",
};

export function Badge({
  children,
  variant = "default",
  size = "md",
  className,
  dot = false,
  removable = false,
  onRemove,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-bold rounded-full border",
        VARIANT_STYLES[variant],
        SIZE_STYLES[size],
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            "w-1.5 h-1.5 rounded-full",
            variant === "success" && "bg-emerald-400",
            variant === "warning" && "bg-amber-400",
            variant === "danger" && "bg-red-400",
            variant === "info" && "bg-cyan-400",
            variant === "primary" && "bg-indigo-400",
            variant === "gradient" && "bg-cyan-400",
            variant === "default" && "bg-slate-400"
          )}
        />
      )}
      {children}
      {removable && (
        <button
          onClick={onRemove}
          className="ml-0.5 hover:opacity-80 transition-opacity"
          aria-label="Remove"
        >
          ×
        </button>
      )}
    </span>
  );
}
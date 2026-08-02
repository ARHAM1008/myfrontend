"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Props {
  value:   number;   // 0-100
  size?:   number;
  stroke?: number;
  color?:  string;
  bg?:     string;
  label?:  string;
  className?: string;
}

export function ProgressRing({
  value, size = 72, stroke = 6, color = "var(--accent)", bg = "rgba(255,255,255,.06)", label, className,
}: Props) {
  const r    = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)} style={{ width:size, height:size }}>
      <svg width={size} height={size}>
        {/* Background circle */}
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={bg} strokeWidth={stroke} />
        {/* Animated progress */}
        <motion.circle
          cx={size/2} cy={size/2} r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease:"easeOut" }}
          className="progress-ring-circle"
          style={{ filter: `drop-shadow(0 0 6px ${color}60)` }}
        />
      </svg>
      {label !== undefined && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-black text-white">{label}</span>
        </div>
      )}
    </div>
  );
}

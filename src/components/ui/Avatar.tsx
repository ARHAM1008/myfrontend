"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { User } from "lucide-react";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

interface AvatarProps {
  src?: string | null;
  alt?: string;
  name?: string;
  size?: AvatarSize;
  className?: string;
  status?: "online" | "offline" | "away" | "busy";
  onClick?: () => void;
}

const SIZE_STYLES: Record<AvatarSize, string> = {
  xs: "w-6 h-6 text-[8px]",
  sm: "w-8 h-8 text-[10px]",
  md: "w-10 h-10 text-xs",
  lg: "w-12 h-12 text-sm",
  xl: "w-16 h-16 text-lg",
  "2xl": "w-20 h-20 text-2xl",
};

const STATUS_STYLES: Record<string, string> = {
  online: "bg-emerald-500",
  offline: "bg-slate-500",
  away: "bg-amber-500",
  busy: "bg-red-500",
};

const STATUS_SIZES: Record<AvatarSize, string> = {
  xs: "w-1.5 h-1.5 ring-1",
  sm: "w-2 h-2 ring-1",
  md: "w-2.5 h-2.5 ring-2",
  lg: "w-3 h-3 ring-2",
  xl: "w-3.5 h-3.5 ring-2",
  "2xl": "w-4 h-4 ring-2",
};

function getInitials(name?: string): string {
  if (!name) return "?";
  const parts = name.split(" ").filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return parts[0][0].toUpperCase();
}

function getColorFromName(name?: string): string {
  if (!name) return "from-indigo-500 to-cyan-500";
  const colors = [
    "from-indigo-500 to-cyan-500",
    "from-purple-500 to-pink-500",
    "from-emerald-500 to-teal-500",
    "from-amber-500 to-orange-500",
    "from-rose-500 to-red-500",
    "from-sky-500 to-blue-500",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

export function Avatar({
  src,
  alt = "",
  name,
  size = "md",
  className,
  status,
  onClick,
}: AvatarProps) {
  const gradient = getColorFromName(name);

  return (
    <div
      className={cn("relative inline-flex shrink-0", onClick && "cursor-pointer")}
      onClick={onClick}
    >
      {src ? (
        <img
          src={src}
          alt={alt || name || "Avatar"}
          className={cn(
            "rounded-full object-cover",
            SIZE_STYLES[size],
            "ring-2 ring-white/10",
            className
          )}
        />
      ) : (
        <div
          className={cn(
            "rounded-full bg-gradient-to-br flex items-center justify-center font-black text-white",
            SIZE_STYLES[size],
            gradient,
            "ring-2 ring-white/10",
            className
          )}
          aria-label={alt || name || "Avatar"}
        >
          {name ? getInitials(name) : <User className="w-1/2 h-1/2" />}
        </div>
      )}

      {status && (
        <span
          className={cn(
            "absolute bottom-0 right-0 rounded-full ring-2 ring-[#050816]",
            STATUS_STYLES[status],
            STATUS_SIZES[size]
          )}
        />
      )}
    </div>
  );
}
"use client";

import { Search } from "lucide-react";

type SearchBarProps = {
  className?: string;
  placeholder?: string;
};

export default function SearchBar({
  className = "",
  placeholder = "Search challenges, topics, interviews...",
}: SearchBarProps) {
  return (
    <label className={`relative block w-full ${className}`}>
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
      <input
        type="search"
        placeholder={placeholder}
        className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.06] px-11 text-sm font-medium text-white placeholder:text-slate-500 outline-none backdrop-blur-xl transition-all duration-200 hover:border-white/20 focus:border-cyan-400/50 focus:bg-white/[0.08] focus:shadow-[0_0_0_3px_rgba(34,211,238,0.12)]"
      />
      <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden items-center gap-0.5 rounded-md border border-white/10 bg-white/[0.055] px-2 py-0.5 text-[10px] font-bold text-slate-400 sm:flex">
        <span>Ctrl</span>
        <span>K</span>
      </kbd>
    </label>
  );
}
"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface DropdownItem {
  label: string;
  value: string;
  icon?: React.ReactNode;
  onClick?: () => void;
}

interface DropdownProps {
  items: DropdownItem[];
  label?: string;
  value?: string;
  placeholder?: string;
  className?: string;
  onChange?: (value: string) => void;
}

export function Dropdown({
  items,
  label,
  value,
  placeholder = "Select...",
  className,
  onChange,
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selectedItem = items.find((item) => item.value === value);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = (item: DropdownItem) => {
    onChange?.(item.value);
    item.onClick?.();
    setOpen(false);
  };

  return (
    <div ref={ref} className={cn("relative", className)}>
      {label && (
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
          {label}
        </label>
      )}
      <button
        onClick={() => setOpen(!open)}
        className="flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.045] px-4 text-sm font-semibold text-slate-200 transition hover:border-white/20"
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span className="flex items-center gap-2">
          {selectedItem?.icon}
          {selectedItem?.label || placeholder}
        </span>
        <ChevronDown className={cn("h-4 w-4 text-slate-400 transition-transform", open && "rotate-180")} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 mt-2 w-full rounded-xl border border-white/10 bg-[#0a0d1a]/95 p-1.5 shadow-2xl backdrop-blur-2xl"
            role="listbox"
          >
            {items.map((item) => (
              <button
                key={item.value}
                onClick={() => handleSelect(item)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition",
                  item.value === value
                    ? "bg-cyan-300/10 text-cyan-200"
                    : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                )}
                role="option"
                aria-selected={item.value === value}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
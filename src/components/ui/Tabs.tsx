"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface TabItem {
  label: string;
  value: string;
  icon?: React.ReactNode;
  content?: React.ReactNode;
}

interface TabsProps {
  items: TabItem[];
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
  variant?: "default" | "pills" | "underline";
}

export function Tabs({
  items,
  defaultValue,
  value: controlledValue,
  onChange,
  className,
  variant = "default",
}: TabsProps) {
  const [internalValue, setInternalValue] = useState(defaultValue || items[0]?.value);
  const value = controlledValue ?? internalValue;

  const handleChange = (newValue: string) => {
    setInternalValue(newValue);
    onChange?.(newValue);
  };

  const activeItem = items.find((item) => item.value === value);

  if (variant === "pills") {
    return (
      <div className={className}>
        <div className="flex flex-wrap gap-2">
          {items.map((item) => (
            <button
              key={item.value}
              onClick={() => handleChange(item.value)}
              className={cn(
                "flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all",
                item.value === value
                  ? "bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/20"
                  : "border border-white/10 bg-white/[0.045] text-slate-400 hover:bg-white/[0.07] hover:text-white"
              )}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
        {activeItem?.content && <div className="mt-6">{activeItem.content}</div>}
      </div>
    );
  }

  if (variant === "underline") {
    return (
      <div className={className}>
        <div className="flex gap-1 border-b border-white/10">
          {items.map((item) => (
            <button
              key={item.value}
              onClick={() => handleChange(item.value)}
              className={cn(
                "relative flex items-center gap-2 px-4 py-3 text-sm font-bold transition-colors",
                item.value === value ? "text-cyan-300" : "text-slate-400 hover:text-white"
              )}
            >
              {item.icon}
              {item.label}
              {item.value === value && (
                <motion.div
                  layoutId="tab-underline"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-500 to-cyan-500"
                />
              )}
            </button>
          ))}
        </div>
        {activeItem?.content && <div className="mt-6">{activeItem.content}</div>}
      </div>
    );
  }

  // Default variant
  return (
    <div className={className}>
      <div className="flex flex-wrap gap-1 rounded-xl border border-white/10 bg-white/[0.045] p-1">
        {items.map((item) => (
          <button
            key={item.value}
            onClick={() => handleChange(item.value)}
            className={cn(
              "relative flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition-all",
              item.value === value ? "text-white" : "text-slate-400 hover:text-white"
            )}
          >
            {item.value === value && (
              <motion.div
                layoutId="tab-default"
                className="absolute inset-0 rounded-lg bg-gradient-to-r from-indigo-500/20 to-cyan-500/20 border border-cyan-300/20"
              />
            )}
            <span className="relative flex items-center gap-2">
              {item.icon}
              {item.label}
            </span>
          </button>
        ))}
      </div>
      {activeItem?.content && <div className="mt-6">{activeItem.content}</div>}
    </div>
  );
}
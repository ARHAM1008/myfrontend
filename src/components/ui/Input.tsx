"use client";

import React, { forwardRef, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?:            string;
  error?:            string;
  success?:          boolean;
  icon?:             React.ReactNode;
  rightIcon?:        React.ReactNode;
  hint?:             string;
  containerClassName?: string;
  inputClassName?:   string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, success, icon, rightIcon, hint, containerClassName, inputClassName, className, type, id, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const [focused, setFocused]           = useState(false);
    const [shake, setShake]               = useState(false);
    const prevError = useRef(error);

    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
    const isPassword = type === "password";
    const inputType  = isPassword ? (showPassword ? "text" : "password") : type;
    const hasValue   = String(props.value ?? "").length > 0;
    const errorId    = error ? `${inputId}-error` : undefined;
    const hintId     = hint  ? `${inputId}-hint`  : undefined;

    // Trigger shake only when a NEW error appears
    useEffect(() => {
      if (error && error !== prevError.current) {
        setShake(true);
        const t = setTimeout(() => setShake(false), 500);
        prevError.current = error;
        return () => clearTimeout(t);
      }
      prevError.current = error;
    }, [error]);

    return (
      <div className={cn("flex flex-col gap-2", containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              "text-sm font-semibold select-none px-0.5 transition-colors duration-200",
              error ? "text-red-400" : focused ? "text-[var(--accent-2)]" : "text-slate-300"
            )}
          >
            {label}
          </label>
        )}

        {/* Wrapper with shake */}
        <div className={cn("relative group flex items-center", shake && "animate-shake")}>
          {/* Left icon */}
          {icon && (
            <div className={cn(
              "absolute left-3.5 top-1/2 -translate-y-1/2 z-10 transition-all duration-200",
              error   ? "text-red-400"
              : focused ? "text-[var(--accent-2)] scale-110"
              :           "text-slate-500 group-hover:text-slate-400"
            )}>
              {icon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            type={inputType}
            onFocus={e => { setFocused(true); props.onFocus?.(e); }}
            onBlur={e  => { setFocused(false); props.onBlur?.(e); }}
            aria-invalid={!!error}
            aria-describedby={cn(errorId, hintId)}
            className={cn(
              "w-full h-11 rounded-xl border text-sm text-white bg-white/[0.04] backdrop-blur-sm",
              "placeholder:text-slate-600 outline-none transition-all duration-200",
              "border-white/10 hover:border-white/18",
              "focus:border-[var(--accent-2)]/50 focus:bg-white/[0.07]",
              "focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent-2)_18%,transparent)]",
              error && "border-red-500/50 focus:border-red-500/60 focus:shadow-[0_0_0_3px_rgba(239,68,68,.15)]",
              success && !error && "border-emerald-500/40 focus:border-emerald-500/50 focus:shadow-[0_0_0_3px_rgba(16,185,129,.12)]",
              icon && "pl-10",
              (isPassword || rightIcon || (success && !error && !isPassword && hasValue)) && "pr-10",
              inputClassName,
              className
            )}
            {...props}
          />

          {/* Password toggle */}
          {isPassword && (
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword(v => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-lg text-slate-500 hover:text-white hover:bg-white/5 transition-all"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          )}

          {/* Right icon or success check */}
          {rightIcon && !isPassword && !success && (
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500">{rightIcon}</div>
          )}
          {success && !error && !isPassword && hasValue && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-400 pointer-events-none"
            >
              <CheckCircle2 className="w-4 h-4" />
            </motion.div>
          )}
        </div>

        {/* Error / hint */}
        <AnimatePresence mode="wait">
          {error ? (
            <motion.p
              key="error"
              id={errorId}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-1.5 text-xs text-red-400 font-medium"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {error}
            </motion.p>
          ) : hint ? (
            <motion.p key="hint" id={hintId} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-slate-500 font-medium">
              {hint}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>
    );
  }
);
Input.displayName = "Input";

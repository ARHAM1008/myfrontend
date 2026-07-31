"use client";

import React, { forwardRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Eye, EyeOff, AlertCircle, CheckCircle2 } from "lucide-react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  success?: boolean;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  hint?: string;
  containerClassName?: string;
  inputClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      success,
      icon,
      rightIcon,
      hint,
      containerClassName,
      inputClassName,
      className,
      type,
      id,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const [focused, setFocused] = useState(false);
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
    const isPassword = type === "password";
    const inputType = isPassword ? (showPassword ? "text" : "password") : type;
    const hasValue = props.value !== undefined && props.value !== null && String(props.value).length > 0;
    const errorId = error ? `${inputId}-error` : undefined;
    const hintId = hint ? `${inputId}-hint` : undefined;

    return (
      <div className={cn("flex flex-col gap-2", containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              "text-sm font-semibold transition-colors duration-200 select-none px-0.5",
              error
                ? "text-red-400"
                : focused
                ? "text-cyan-300"
                : "text-slate-300"
            )}
          >
            {label}
          </label>
        )}

        <div className="relative group flex items-center">
          {icon && (
            <div
              className={cn(
                "absolute left-3.5 top-1/2 -translate-y-1/2 transition-all duration-200 z-10",
                error
                  ? "text-red-400"
                  : focused
                  ? "text-cyan-400 scale-110"
                  : "text-slate-500 group-hover:text-slate-400"
              )}
            >
              {icon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            type={inputType}
            onFocus={(e) => {
              setFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              props.onBlur?.(e);
            }}
            aria-invalid={!!error}
            aria-describedby={cn(errorId, hintId)}
            className={cn(
              "w-full h-12 rounded-xl border bg-[#050816]/60 backdrop-blur-sm text-sm text-white",
              "placeholder:text-slate-500 outline-none transition-all duration-200",
              "border-white/10 hover:border-white/15",
              "focus:border-cyan-400/50 focus:bg-[#050816]/80",
              "focus:shadow-[0_0_0_3px_rgba(6,182,212,0.12),0_0_20px_rgba(6,182,212,0.08)]",
              error &&
                "border-red-500/50 hover:border-red-500/50 focus:border-red-500/50 focus:shadow-[0_0_0_3px_rgba(239,68,68,0.12)]",
              success &&
                !error &&
                "border-emerald-500/40 hover:border-emerald-500/40 focus:border-emerald-500/50 focus:shadow-[0_0_0_3px_rgba(16,185,129,0.12)]",
              icon && "pl-11",
              (isPassword || rightIcon || (success && !error && !isPassword && hasValue)) && "pr-11",
              inputClassName,
              className
            )}
            {...props}
          />

          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className={cn(
                "absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center",
                "w-8 h-8 rounded-lg text-slate-500 hover:text-white hover:bg-white/5",
                "transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
              )}
              aria-label={showPassword ? "Hide password" : "Show password"}
              tabIndex={-1}
            >
              {showPassword ? (
                <EyeOff className="w-[18px] h-[18px]" />
              ) : (
                <Eye className="w-[18px] h-[18px]" />
              )}
            </button>
          )}

          {rightIcon && !isPassword && !success && (
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500">
              {rightIcon}
            </div>
          )}

          {success && !error && !isPassword && hasValue && (
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-400 pointer-events-none">
              <CheckCircle2 className="w-[18px] h-[18px]" />
            </div>
          )}
        </div>

        {error ? (
          <p
            id={errorId}
            className="flex items-center gap-1.5 text-xs text-red-400 font-medium"
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            {error}
          </p>
        ) : hint ? (
          <p id={hintId} className="text-xs text-slate-500 font-medium">
            {hint}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";
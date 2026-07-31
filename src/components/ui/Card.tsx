"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { cardHover } from "@/animations/variants";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glow?: boolean;
  onClick?: () => void;
  as?: "div" | "section" | "article" | "aside";
}

export function Card({
  children,
  className,
  hover = false,
  glow = false,
  onClick,
  as: Tag = "div",
}: CardProps) {
  const classes = cn(
    "glass-card",
    glow && "shadow-[#3B82F6]/5 border-[#3B82F6]/20",
    onClick && "cursor-pointer",
    className
  );

  if (hover) {
    return (
      <motion.div
        variants={cardHover}
        initial="rest"
        whileHover="hover"
        whileTap={onClick ? "tap" : undefined}
        className={classes}
        onClick={onClick}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <Tag className={classes} onClick={onClick}>
      {children}
    </Tag>
  );
}

export function CardHeader({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-4 border-b border-white/10 pb-4 mb-4", className)}>
      {children}
    </div>
  );
}

export function CardContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn(className)}>{children}</div>;
}

export function CardFooter({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("border-t border-white/10 pt-4 mt-4", className)}>
      {children}
    </div>
  );
}
"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface CardProps {
  children:   React.ReactNode;
  className?: string;
  hover?:     boolean;   // lift + shimmer
  tilt?:      boolean;   // 3-D mouse tilt
  glow?:      boolean;   // accent border glow
  onClick?:   () => void;
  as?: "div" | "section" | "article" | "aside";
}

/** 3-D tilt card — follows mouse position */
function TiltCard({ children, className, glow, onClick }: CardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({});
  const [shine, setShine] = useState<React.CSSProperties>({});

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width  - 0.5;   // -0.5 … 0.5
    const y = (e.clientY - r.top)  / r.height - 0.5;
    setStyle({
      transform: `perspective(700px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) scale(1.02)`,
      transition: "transform 0.08s linear",
    });
    setShine({
      background: `radial-gradient(circle at ${e.clientX - r.left}px ${e.clientY - r.top}px, rgba(255,255,255,.10) 0%, transparent 60%)`,
    });
  };

  const onLeave = () => {
    setStyle({ transform: "perspective(700px) rotateY(0deg) rotateX(0deg) scale(1)", transition: "transform .35s ease" });
    setShine({});
  };

  return (
    <div
      ref={ref}
      className={cn(
        "glass card-3d cursor-pointer",
        glow && "border-glow",
        onClick && "cursor-pointer",
        className
      )}
      style={{ ...style }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      onClick={onClick}
    >
      {children}
      {/* Light reflection overlay */}
      <div
        className="pointer-events-none absolute inset-0 rounded-[inherit] z-10"
        style={shine}
      />
    </div>
  );
}

export function Card({ children, className, hover = false, tilt = false, glow = false, onClick, as: Tag = "div" }: CardProps) {
  if (tilt) return <TiltCard className={className} glow={glow} onClick={onClick}>{children}</TiltCard>;

  if (hover) {
    return (
      <motion.div
        whileHover={{ y: -5, scale: 1.015, boxShadow: "0 20px 50px rgba(0,0,0,.5), 0 0 0 1px rgba(59,130,246,.15)" }}
        whileTap={{ scale: 0.99 }}
        transition={{ type: "spring", stiffness: 320, damping: 24 }}
        className={cn("glass", glow && "border-glow", onClick && "cursor-pointer", className)}
        onClick={onClick}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <Tag className={cn("glass", glow && "border-glow", onClick && "cursor-pointer", className)} onClick={onClick}>
      {children}
    </Tag>
  );
}

export function CardHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex items-center justify-between gap-4 border-b border-white/[0.07] pb-4 mb-4", className)}>{children}</div>;
}

export function CardContent({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn(className)}>{children}</div>;
}

export function CardFooter({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("border-t border-white/[0.07] pt-4 mt-4", className)}>{children}</div>;
}

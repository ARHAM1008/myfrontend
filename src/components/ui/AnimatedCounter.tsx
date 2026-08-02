"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

interface Props {
  value:    number;
  duration?: number;  // ms
  prefix?:  string;
  suffix?:  string;
  className?: string;
}

export function AnimatedCounter({ value, duration = 1200, prefix = "", suffix = "", className }: Props) {
  const [count, setCount] = useState(0);
  const ref    = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  useEffect(() => {
    if (!inView) return;
    const steps  = 50;
    const step   = value / steps;
    const delay  = duration / steps;
    let n = 0;
    const id = setInterval(() => {
      n += step;
      if (n >= value) { setCount(value); clearInterval(id); }
      else              setCount(Math.floor(n));
    }, delay);
    return () => clearInterval(id);
  }, [inView, value, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}{count.toLocaleString()}{suffix}
    </span>
  );
}

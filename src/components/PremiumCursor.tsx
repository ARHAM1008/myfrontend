"use client";

import { useEffect, useRef, useState } from "react";

/**
 * PremiumCursor — outer ring + inner dot, smooth rAF lerp follow.
 * Only renders after mount to avoid SSR/hydration mismatch.
 * Skipped entirely on touch (pointer: coarse) devices.
 */
export function PremiumCursor() {
  const [mounted, setMounted] = useState(false);
  const ringRef  = useRef<HTMLDivElement>(null);
  const dotRef   = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  // Step 1: mark mounted (client only)
  useEffect(() => {
    // Don't activate on touch-primary devices
    if (window.matchMedia("(pointer: coarse)").matches) return;
    setMounted(true);
  }, []);

  // Step 2: wire up mouse tracking after mount
  useEffect(() => {
    if (!mounted) return;

    const ring  = ringRef.current;
    const dot   = dotRef.current;
    const label = labelRef.current;
    if (!ring || !dot || !label) return;

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx, ry = my;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;

      // dot follows instantly
      dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;

      // cursor label
      label.style.top  = `${my}px`;
      label.style.left = `${mx}px`;

      const target = e.target as HTMLElement;

      // data-cursor label
      const cursorEl = target.closest("[data-cursor]") as HTMLElement | null;
      if (cursorEl?.dataset.cursor) {
        label.textContent = cursorEl.dataset.cursor;
        label.classList.add("visible");
      } else {
        label.classList.remove("visible");
      }

      // hovering state — skip text inputs so native caret cursor still shows
      const isTextField = !!target.closest("input,textarea,select");
      const isInteractive = !isTextField && !!target.closest("a,button,[role='button'],[data-hover]");
      ring.classList.toggle("hovering", isInteractive);
    };

    const onDown = () => ring.classList.add("clicking");
    const onUp   = () => ring.classList.remove("clicking");

    const tick = () => {
      rx += (mx - rx) * 0.12;
      ry += (my - ry) * 0.12;
      ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      rafId = requestAnimationFrame(tick);
    };

    document.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mousedown", onDown);
    document.addEventListener("mouseup",   onUp);
    rafId = requestAnimationFrame(tick);

    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("mouseup",   onUp);
      cancelAnimationFrame(rafId);
    };
  }, [mounted]);

  // Don't render anything on server or touch devices
  if (!mounted) return null;

  return (
    <>
      <div ref={ringRef}  id="cm-cursor-ring"  aria-hidden="true" />
      <div ref={dotRef}   id="cm-cursor-dot"   aria-hidden="true" />
      <div ref={labelRef} id="cm-cursor-label" aria-hidden="true" />
    </>
  );
}

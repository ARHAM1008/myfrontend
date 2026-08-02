"use client";

import { useEffect } from "react";

/**
 * SmoothScroller — wraps Lenis smooth scrolling.
 * Degrades gracefully if lenis is not yet installed.
 */
export function SmoothScroller() {
  useEffect(() => {
    let lenis: any = null;
    let rafId = 0;

    const init = async () => {
      try {
        const LenisModule = await import("lenis");
        const Lenis = LenisModule.default ?? LenisModule.Lenis;
        if (!Lenis) return;

        lenis = new Lenis({
          duration: 1.1,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          orientation: "vertical",
          smoothWheel: true,
        });

        const raf = (time: number) => {
          lenis.raf(time);
          rafId = requestAnimationFrame(raf);
        };
        rafId = requestAnimationFrame(raf);

        document.documentElement.classList.add("lenis");
      } catch {
        // lenis not installed — native scrolling remains
      }
    };

    init();

    return () => {
      cancelAnimationFrame(rafId);
      lenis?.destroy?.();
      document.documentElement.classList.remove("lenis");
    };
  }, []);

  return null;
}

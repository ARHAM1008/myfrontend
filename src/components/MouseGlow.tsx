"use client";

import { useEffect } from "react";

/**
 * Mouse Glow Component
 * Tracks cursor position to create a dynamic lighting effect
 */
export function MouseGlow() {
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const glow = document.getElementById("mouse-glow");
      if (glow) {
        glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
      }
    };

    document.addEventListener("mousemove", handleMouseMove);
    return () => document.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div
      className="mouse-glow"
      id="mouse-glow"
      aria-hidden="true"
    />
  );
}
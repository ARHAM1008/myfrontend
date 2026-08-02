"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useGamification } from "@/context/GamificationContext";

interface CompilerState { language: string; code: string; }

/**
 * Collects current-page context so the floating AI assistant
 * can give contextual, relevant answers.
 */
export function useAIContext() {
  const pathname = usePathname();
  const { xp, level, rank, streak } = useGamification();

  const segments    = pathname.split("/").filter(Boolean);
  const currentPage = segments[segments.length - 1] ?? "dashboard";

  // Read compiler state client-side only
  const [compilerCode, setCompilerCode] = useState<CompilerState | null>(null);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("codementor.compiler.state");
      if (!raw) return;
      const parsed = JSON.parse(raw);
      setCompilerCode({
        language: parsed.language ?? "python",
        code:     (parsed.code ?? "").slice(0, 800),
      });
    } catch { /* ignore parse errors */ }
  }, [pathname]); // re-read when user navigates

  const systemPrompt = [
    "You are CodeMentor AI — an intelligent assistant embedded in the CodeMentor developer platform.",
    "",
    "Current context:",
    `- Page: /${pathname}`,
    `- User XP: ${xp} | Level: ${level} | Rank: ${rank} | Streak: ${streak} days`,
    compilerCode
      ? `- Active language in compiler: ${compilerCode.language}\n- Code:\n\`\`\`${compilerCode.language}\n${compilerCode.code}\n\`\`\``
      : "",
    "",
    "You can:",
    "1. Answer coding questions, explain concepts, debug code, review code.",
    '2. Navigate: {"action":"navigate","path":"/compiler"}',
    '3. Change theme: {"action":"theme","theme":"cyberpunk"}',
    '4. Run code: {"action":"run_code"}',
    "",
    "Be concise and developer-focused. Format code in markdown blocks.",
    "For navigation/action commands return ONLY the JSON, no prose.",
  ].filter(Boolean).join("\n");

  return { pathname, currentPage, xp, level, rank, streak, compilerCode, systemPrompt };
}

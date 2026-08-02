"use client";

import {
  useCallback, useEffect, useRef, useState,
} from "react";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Bot, ChevronDown, Command, Copy, Mic, MicOff,
  Minimize2, Maximize2, RefreshCw, Send, Sparkles,
  StopCircle, Trash2, X, Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAIContext } from "@/hooks/useAIContext";
import { useAICommands } from "@/hooks/useAICommands";
import { useToast } from "@/contexts/ToastContext";

// ─── Types ────────────────────────────────────────────────────
interface Message {
  id:         string;
  role:       "user" | "assistant";
  content:    string;
  streaming?: boolean;
}

type Mode = "chat" | "command";

const SUGGESTIONS = [
  "Explain binary search",
  "Open the compiler",
  "What's my current level?",
  "Change theme to cyberpunk",
  "Help me debug this code",
  "Start an interview session",
];

// ─── Inline markdown renderer ──────────────────────────────────
function MsgContent({ text, streaming }: { text: string; streaming?: boolean }) {
  const parts = text.split(/(```[\s\S]*?```)/g);
  return (
    <div className="space-y-1.5 text-[13px] leading-relaxed">
      {parts.map((p, i) => {
        if (p.startsWith("```") && p.endsWith("```")) {
          const inner = p.slice(3, -3);
          const nl = inner.indexOf("\n");
          const lang = nl > 0 ? inner.slice(0, nl).trim() : "";
          const code = nl > 0 ? inner.slice(nl + 1) : inner;
          return (
            <pre key={i} className="overflow-x-auto rounded-lg bg-black/40 p-2.5 text-[11px] font-mono text-slate-200 border border-white/[0.07]">
              {lang && <span className="block text-[9px] font-bold text-slate-500 uppercase mb-1">{lang}</span>}
              {code.trimEnd()}
            </pre>
          );
        }
        return (
          <span key={i}
            dangerouslySetInnerHTML={{
              __html: p
                .replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold text-white">$1</strong>')
                .replace(/`([^`]+)`/g, '<code class="bg-white/10 px-1 py-0.5 rounded text-[11px] text-cyan-300 font-mono">$1</code>')
                .replace(/\n/g, "<br/>"),
            }}
          />
        );
      })}
      {streaming && <span className="inline-block h-3.5 w-1.5 animate-pulse rounded-sm bg-blue-400 ml-0.5" />}
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────
export function FloatingAIAssistant() {
  const [open,      setOpen]      = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [mode,      setMode]      = useState<Mode>("chat");
  const [messages,  setMessages]  = useState<Message[]>([]);
  const [input,     setInput]     = useState("");
  const [streaming, setStreaming] = useState(false);
  const [listening, setListening] = useState(false);
  const [position,  setPosition]  = useState({ x: 0, y: 0 });
  // Safe window dimensions — avoids SSR mismatch
  const [winW, setWinW] = useState(1200);
  const [winH, setWinH] = useState(800);

  useEffect(() => {
    const update = () => { setWinW(window.innerWidth); setWinH(window.innerHeight); };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const endRef     = useRef<HTMLDivElement>(null);
  const textRef    = useRef<HTMLTextAreaElement>(null);
  const abortRef   = useRef<AbortController | null>(null);
  const dragCtrls  = useDragControls();
  const router     = useRouter();

  const ctx                  = useAIContext();
  const { search: cmdSearch } = useAICommands();
  const { success, error: showError } = useToast();

  // Restore position from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("cm_ai_orb_pos");
    if (saved) {
      try { setPosition(JSON.parse(saved)); } catch { /* ignore */ }
    }
  }, []);

  // Ctrl+Space global shortcut
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.code === "Space") {
        e.preventDefault();
        setOpen(v => !v);
        setMinimized(false);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  // Auto-scroll
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const mid = () => Math.random().toString(36).slice(2, 11);

  // ── Handle action JSON from AI ─────────────────────────────
  const handleActionJSON = useCallback((text: string): boolean => {
    try {
      const trimmed = text.trim();
      if (!trimmed.startsWith("{")) return false;
      const obj = JSON.parse(trimmed);
      if (obj.action === "navigate" && obj.path) {
        router.push(obj.path);
        return true;
      }
      if (obj.action === "theme" && obj.theme) {
        // dispatch a custom event — ThemeContext listens for it
        window.dispatchEvent(new CustomEvent("cm:set-theme", { detail: obj.theme }));
        success("Theme changed", obj.theme);
        return true;
      }
      if (obj.action === "run_code") {
        router.push("/compiler");
        return true;
      }
    } catch { /* not JSON */ }
    return false;
  }, [router, success]);

  // ── Send message ──────────────────────────────────────────
  const send = useCallback(async (text?: string) => {
    const msg = (text ?? input).trim();
    if (!msg || streaming) return;

    // Check if it's a command first (instant response)
    const cmdResults = cmdSearch(msg);
    if (cmdResults.length > 0 && msg.split(" ").length <= 4) {
      const topCmd = cmdResults[0];
      const score  = topCmd.keywords.toLowerCase().includes(msg.toLowerCase()) ||
                     topCmd.label.toLowerCase().includes(msg.toLowerCase());
      if (score) {
        const userMsg: Message = { id: mid(), role: "user",      content: msg };
        const asstMsg: Message = { id: mid(), role: "assistant", content: `Running: **${topCmd.label}**…` };
        setMessages(p => [...p, userMsg, asstMsg]);
        setInput("");
        setTimeout(() => topCmd.run(), 400);
        return;
      }
    }

    const userMsg: Message  = { id: mid(), role: "user",      content: msg };
    const asstId  = mid();
    const asstMsg: Message  = { id: asstId, role: "assistant", content: "", streaming: true };

    setMessages(p => [...p, userMsg, asstMsg]);
    setInput("");
    if (textRef.current) textRef.current.style.height = "auto";
    setStreaming(true);
    abortRef.current = new AbortController();

    try {
      const token = localStorage.getItem("token");
      const history = messages.slice(-8).map(m => ({ role: m.role, content: m.content }));

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api"}/ai/chat/stream`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            message:       msg,
            model:         "llama-3.3-70b-versatile",
            history,
            system_prompt: ctx.systemPrompt,
          }),
          signal: abortRef.current.signal,
        }
      );

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const reader  = res.body?.getReader();
      const decoder = new TextDecoder();
      let   buffer  = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          for (const line of decoder.decode(value).split("\n")) {
            if (!line.startsWith("data: ")) continue;
            const data = line.slice(6).trim();
            if (data === "[DONE]") continue;
            try {
              const t = JSON.parse(data).choices?.[0]?.delta?.content ?? "";
              buffer += t;
              setMessages(p => p.map(m =>
                m.id === asstId ? { ...m, content: buffer } : m
              ));
            } catch { /* skip */ }
          }
        }
      }

      // Check if final response is an action command
      if (!handleActionJSON(buffer)) {
        setMessages(p => p.map(m =>
          m.id === asstId ? { ...m, streaming: false } : m
        ));
      } else {
        setMessages(p => p.filter(m => m.id !== asstId));
      }
    } catch (err: any) {
      const errTxt = err.name === "AbortError"
        ? "_(stopped)_"
        : "⚠️ Couldn't reach AI — check your backend is running.";
      setMessages(p => p.map(m =>
        m.id === asstId ? { ...m, content: errTxt, streaming: false } : m
      ));
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  }, [input, streaming, messages, ctx.systemPrompt, cmdSearch, handleActionJSON]);

  // ── Voice ─────────────────────────────────────────────────
  const toggleVoice = useCallback(() => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      showError("Voice not supported", "Your browser doesn't support Speech Recognition.");
      return;
    }
    if (listening) { setListening(false); return; }

    const SR = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
    const rec = new SR();
    rec.lang           = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
      setListening(false);
      setTimeout(() => send(transcript), 200);
    };
    rec.onerror  = () => setListening(false);
    rec.onend    = () => setListening(false);

    rec.start();
    setListening(true);
  }, [listening, showError, send]);

  const autoResize = () => {
    const t = textRef.current;
    if (t) { t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight, 120) + "px"; }
  };

  // Orb button
  if (!open) {
    return (
      <motion.button
        drag
        dragConstraints={{ left: -winW + 80, right: 0, top: -winH + 80, bottom: 0 }}
        dragElastic={0.1}
        onDragEnd={(_, info) => {
          const newPos = { x: position.x + info.offset.x, y: position.y + info.offset.y };
          setPosition(newPos);
          localStorage.setItem("cm_ai_orb_pos", JSON.stringify(newPos));
        }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20, delay: 1.2 }}
        className="fixed bottom-6 right-6 z-[150] flex h-14 w-14 cursor-grab active:cursor-grabbing items-center justify-center rounded-full shadow-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        style={{
          background: "linear-gradient(135deg, #3b82f6, #8b5cf6, #06b6d4)",
          boxShadow:  "0 0 0 3px rgba(59,130,246,.25), 0 0 30px rgba(139,92,246,.4), 0 8px 32px rgba(0,0,0,.6)",
          bottom: "max(24px, env(safe-area-inset-bottom, 24px))",
          right:  "max(24px, env(safe-area-inset-right, 24px))",
        }}
        onClick={() => { setOpen(true); setMinimized(false); }}
        aria-label="Open AI Assistant (Ctrl+Space)"
        data-cursor="AI Chat"
        whileHover={{ scale: 1.12 }}
        whileTap={{ scale: 0.93 }}
      >
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        >
          <Sparkles className="h-6 w-6 text-white drop-shadow" />
        </motion.div>

        {/* Animated glow rings */}
        <span className="pointer-events-none absolute inset-0 rounded-full border border-blue-400/40 animate-ping" />
        <span className="pointer-events-none absolute -inset-1 rounded-full border border-purple-400/20 animate-pulse" />
      </motion.button>
    );
  }

  return (
    <motion.div
      drag
      dragListener={false}
      dragControls={dragCtrls}
      dragConstraints={{ left: -winW + 380, right: 0, top: -winH + 100, bottom: 0 }}
      dragElastic={0.05}
      onDragEnd={(_, info) => {
        const newPos = { x: position.x + info.offset.x, y: position.y + info.offset.y };
        setPosition(newPos);
        localStorage.setItem("cm_ai_orb_pos", JSON.stringify(newPos));
      }}
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      className={cn(
        "fixed bottom-6 right-6 z-[150] flex flex-col overflow-hidden rounded-2xl shadow-2xl",
        "border border-white/[0.12] bg-[#07091d]/95 backdrop-blur-2xl",
        minimized ? "h-14 w-72" : "h-[520px] w-[calc(100vw-48px)] max-w-[360px]"
      )}
      style={{ boxShadow: "0 0 0 1px rgba(139,92,246,.15), 0 24px 60px rgba(0,0,0,.7), 0 0 40px rgba(59,130,246,.08)" }}
    >
      {/* ── Title bar ─────────────────────────────────────── */}
      <div
        className="flex h-14 shrink-0 cursor-grab active:cursor-grabbing items-center gap-2.5 border-b border-white/[0.07] px-4 select-none"
        onPointerDown={e => dragCtrls.start(e)}
      >
        <motion.div
          animate={{ rotate: streaming ? 360 : 0 }}
          transition={{ duration: 1.5, repeat: streaming ? Infinity : 0, ease: "linear" }}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
          style={{ background: "linear-gradient(135deg,#3b82f6,#8b5cf6)" }}
        >
          <Sparkles className="h-4 w-4 text-white" />
        </motion.div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-black text-white leading-none">CodeMentor AI</p>
          <p className="text-[10px] text-slate-500 mt-0.5">
            {streaming ? "Thinking…" : listening ? "Listening…" : "Ready · Ctrl+Space"}
          </p>
        </div>

        {/* Mode chips */}
        <div className="flex gap-1">
          {(["chat","command"] as Mode[]).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={cn(
                "rounded-lg px-2 py-0.5 text-[9px] font-bold uppercase transition-all",
                mode === m
                  ? "bg-indigo-500/25 text-indigo-300 border border-indigo-500/30"
                  : "text-slate-600 hover:text-slate-400"
              )}
            >{m}</button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <button onClick={() => setMinimized(v => !v)} className="text-slate-600 hover:text-slate-300 transition-colors" aria-label={minimized ? "Expand" : "Minimize"}>
            {minimized ? <Maximize2 className="h-3.5 w-3.5" /> : <Minimize2 className="h-3.5 w-3.5" />}
          </button>
          <button onClick={() => setOpen(false)} className="text-slate-600 hover:text-red-400 transition-colors" aria-label="Close AI Assistant">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* ── Body (hidden when minimized) ─────────────────── */}
      {!minimized && (
        <>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto scrollbar-hide px-3 py-3 space-y-3">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center px-3 py-8">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl" style={{ background: "linear-gradient(135deg,#3b82f6,#8b5cf6)" }}>
                  <Bot className="h-6 w-6 text-white" />
                </div>
                <p className="text-sm font-bold text-white mb-1">How can I help?</p>
                <p className="text-[11px] text-slate-500 mb-4">Ask me anything or try a command.</p>
                <div className="grid grid-cols-2 gap-1.5 w-full">
                  {SUGGESTIONS.map(s => (
                    <button key={s} onClick={() => send(s)}
                      className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-1.5 text-left text-[10px] font-medium text-slate-400 hover:bg-white/[0.07] hover:text-white transition-all line-clamp-1">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map(m => (
                  <div key={m.id} className={cn("flex gap-2", m.role === "user" ? "justify-end" : "justify-start")}>
                    {m.role === "assistant" && (
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg" style={{ background: "linear-gradient(135deg,#3b82f6,#8b5cf6)" }}>
                        <Bot className="h-3 w-3 text-white" />
                      </div>
                    )}
                    <div className={cn(
                      "max-w-[85%] rounded-xl px-3 py-2 text-[13px]",
                      m.role === "user"
                        ? "bg-indigo-500/20 border border-indigo-500/25 text-white"
                        : "bg-white/[0.04] border border-white/[0.07] text-slate-200"
                    )}>
                      <MsgContent text={m.content} streaming={m.streaming} />
                    </div>
                  </div>
                ))}
                <div ref={endRef} />
              </>
            )}
          </div>

          {/* Command mode suggestion list */}
          {mode === "command" && input.trim() && (
            <div className="border-t border-white/[0.06] bg-[#050816]/80 px-2 py-1.5 max-h-36 overflow-y-auto scrollbar-hide">
              {cmdSearch(input).slice(0, 6).map(cmd => (
                <button key={cmd.id} onClick={() => { cmd.run(); setInput(""); }}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-slate-300 hover:bg-white/[0.06] hover:text-white transition-all">
                  <span className="text-sm w-4 text-center">{cmd.icon}</span>
                  <span className="flex-1 text-left font-medium">{cmd.label}</span>
                </button>
              ))}
            </div>
          )}

          {/* Action row */}
          {messages.length > 0 && (
            <div className="flex items-center gap-2 border-t border-white/[0.05] px-3 py-1.5">
              <button onClick={() => setMessages([])} className="text-[10px] text-slate-700 hover:text-slate-400 transition-colors flex items-center gap-1" title="Clear chat">
                <Trash2 className="h-3 w-3" /> Clear
              </button>
              {!streaming && messages.length > 1 && (
                <button
                  onClick={() => {
                    const lastUser = [...messages].reverse().find(m => m.role === "user");
                    if (lastUser) { setMessages(p => p.slice(0, -1)); send(lastUser.content); }
                  }}
                  className="text-[10px] text-slate-700 hover:text-slate-400 transition-colors flex items-center gap-1" title="Regenerate">
                  <RefreshCw className="h-3 w-3" /> Retry
                </button>
              )}
            </div>
          )}

          {/* Input row */}
          <div className="border-t border-white/[0.07] bg-[#050816]/50 px-3 py-2.5">
            <div className="flex items-end gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 focus-within:border-indigo-500/30 transition-all">
              <textarea
                ref={textRef}
                value={input}
                onChange={e => { setInput(e.target.value); autoResize(); }}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                placeholder={mode === "command" ? "Type a command…" : "Ask AI…"}
                rows={1}
                className="flex-1 resize-none bg-transparent text-[13px] text-white placeholder:text-slate-600 focus:outline-none"
                aria-label="AI message input"
              />
              <div className="flex shrink-0 items-center gap-1.5">
                <button onClick={toggleVoice}
                  className={cn("flex h-7 w-7 items-center justify-center rounded-lg transition-all",
                    listening ? "bg-red-500/20 text-red-400 animate-pulse" : "text-slate-600 hover:text-slate-300 hover:bg-white/[0.06]")}
                  aria-label={listening ? "Stop listening" : "Voice input"}>
                  {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                </button>

                {streaming ? (
                  <button onClick={() => abortRef.current?.abort()}
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all"
                    aria-label="Stop generation">
                    <StopCircle className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button onClick={() => send()} disabled={!input.trim()}
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-500 text-white disabled:opacity-40 hover:brightness-110 transition-all"
                    aria-label="Send message">
                    <Send className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
            <p className="mt-1 text-center text-[9px] text-slate-700">Shift+Enter for new line · Ctrl+Space to toggle</p>
          </div>
        </>
      )}
    </motion.div>
  );
}

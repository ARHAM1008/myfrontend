"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain, Code2, Plus, Trash2, Upload, FileText, FolderOpen,
  Send, StopCircle, Sparkles, ChevronDown, Bug, Wrench,
  GitBranch, Shield, Gauge, BookOpen, Copy, Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/contexts/ToastContext";
import { fadeUp } from "@/animations/variants";

interface AgentFile { path: string; content: string; }
interface AgentMessage { id: string; role: "user" | "assistant"; content: string; isStreaming?: boolean; }

const AGENT_CAPABILITIES = [
  { icon: Code2,    label: "Explain Architecture",    prompt: "Explain the architecture and key patterns in these files." },
  { icon: Bug,      label: "Find Bugs",                prompt: "Find all bugs, issues, and potential runtime errors in the code." },
  { icon: Wrench,   label: "Suggest Refactors",        prompt: "Suggest specific refactoring improvements for the code." },
  { icon: Shield,   label: "Security Audit",           prompt: "Audit the code for security vulnerabilities and suggest fixes." },
  { icon: Gauge,    label: "Performance Review",       prompt: "Analyze and suggest performance optimizations." },
  { icon: GitBranch,"label": "Generate Commit Msg",   prompt: "Generate a detailed git commit message for these changes." },
  { icon: BookOpen, label: "Generate Docs",            prompt: "Generate comprehensive documentation for these code files." },
  { icon: Sparkles, label: "Code Review",              prompt: "Perform a thorough code review and provide actionable feedback." },
];

function MessageContent({ content, isStreaming }: { content: string; isStreaming?: boolean }) {
  const { success } = useToast();
  const parts = content.split(/(```[\s\S]*?```)/g);
  return (
    <div className="space-y-2">
      {parts.map((part, i) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          const inner = part.slice(3, -3);
          const nl = inner.indexOf("\n");
          const lang = nl > 0 ? inner.slice(0, nl).trim() : "";
          const code = nl > 0 ? inner.slice(nl + 1) : inner;
          return (
            <div key={i} className="rounded-xl overflow-hidden border border-white/10 bg-[#030712]">
              <div className="flex items-center justify-between px-4 py-2 bg-white/[0.03] border-b border-white/[0.06]">
                <span className="text-[10px] font-bold uppercase text-slate-500">{lang || "code"}</span>
                <button onClick={() => { navigator.clipboard.writeText(code); success("Copied!"); }}
                  className="text-[10px] text-slate-500 hover:text-white flex items-center gap-1">
                  <Copy className="h-3 w-3" /> Copy
                </button>
              </div>
              <pre className="p-4 text-xs overflow-x-auto font-mono text-slate-200 leading-relaxed">
                <code>{code.trimEnd()}</code>
              </pre>
            </div>
          );
        }
        return (
          <div key={i} className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap"
            dangerouslySetInnerHTML={{ __html: part
              .replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold text-white">$1</strong>')
              .replace(/`([^`]+)`/g, '<code class="bg-white/10 px-1.5 py-0.5 rounded text-xs text-cyan-300 font-mono">$1</code>')
            }}
          />
        );
      })}
      {isStreaming && <span className="inline-block w-2 h-4 bg-purple-400 animate-pulse rounded ml-1" />}
    </div>
  );
}

export default function AgentPage() {
  const [files, setFiles] = useState<AgentFile[]>([]);
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [newFilePath, setNewFilePath] = useState("");
  const [newFileContent, setNewFileContent] = useState("");
  const [showAddFile, setShowAddFile] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { success, error: showError } = useToast();

  const addFile = () => {
    if (!newFilePath.trim() || !newFileContent.trim()) return;
    setFiles((prev) => [...prev, { path: newFilePath.trim(), content: newFileContent.trim() }]);
    setNewFilePath(""); setNewFileContent(""); setShowAddFile(false);
    success("File added", `${newFilePath} added to context`);
  };

  const removeFile = (path: string) => {
    setFiles((prev) => prev.filter((f) => f.path !== path));
  };

  const sendMessage = useCallback(async (prompt?: string) => {
    const msg = (prompt || input).trim();
    if (!msg || isStreaming) return;

    const userMsg: AgentMessage = { id: Math.random().toString(36).slice(2), role: "user", content: msg };
    const asstMsg: AgentMessage = { id: Math.random().toString(36).slice(2), role: "assistant", content: "", isStreaming: true };

    setMessages((prev) => [...prev, userMsg, asstMsg]);
    setInput("");
    setIsStreaming(true);
    abortRef.current = new AbortController();

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/agent/analyze`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          body: JSON.stringify({ query: msg, files: files.slice(0, 20) }),
          signal: abortRef.current.signal,
        }
      );

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          for (const line of decoder.decode(value).split("\n")) {
            if (!line.startsWith("data: ")) continue;
            const data = line.slice(6).trim();
            if (data === "[DONE]") continue;
            try {
              const chunk = JSON.parse(data);
              const t = chunk.choices?.[0]?.delta?.content ?? "";
              if (t) {
                setMessages((prev) =>
                  prev.map((m) => m.id === asstMsg.id ? { ...m, content: m.content + t } : m)
                );
              }
            } catch { /* skip */ }
          }
        }
      }
      setMessages((prev) => prev.map((m) => m.id === asstMsg.id ? { ...m, isStreaming: false } : m));
    } catch (err: any) {
      setMessages((prev) => prev.map((m) =>
        m.id === asstMsg.id ? { ...m, content: err.name === "AbortError" ? m.content + "\n_Stopped._" : "Error: Failed to connect.", isStreaming: false } : m
      ));
      if (err.name !== "AbortError") showError("Agent Error", "Failed to connect to AI agent");
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    }
  }, [input, isStreaming, files, showError]);

  return (
    <div className="flex h-[calc(100vh-56px)] overflow-hidden">
      {/* File Context Panel */}
      <div className="hidden w-72 shrink-0 flex-col border-r border-white/[0.06] bg-[#070a18]/80 backdrop-blur-xl lg:flex">
        <div className="border-b border-white/[0.06] p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-black text-white">Repository Context</p>
            <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-indigo-300">{files.length} files</span>
          </div>
          <button
            onClick={() => setShowAddFile(!showAddFile)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500/15 border border-indigo-500/20 py-2 text-xs font-bold text-indigo-300 hover:bg-indigo-500/25 transition-all"
          >
            <Plus className="h-3.5 w-3.5" /> Add File
          </button>
        </div>

        <AnimatePresence>
          {showAddFile && (
            <motion.div
              initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-b border-white/[0.06] p-3 space-y-2"
            >
              <input value={newFilePath} onChange={(e) => setNewFilePath(e.target.value)}
                placeholder="src/components/Button.tsx"
                className="w-full rounded-lg border border-white/[0.07] bg-white/[0.04] px-3 py-1.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/40"
              />
              <textarea value={newFileContent} onChange={(e) => setNewFileContent(e.target.value)}
                placeholder="Paste file contents..."
                className="h-24 w-full resize-none rounded-lg border border-white/[0.07] bg-white/[0.04] p-2 text-xs font-mono text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/40"
              />
              <div className="flex gap-2">
                <button onClick={addFile}
                  className="flex-1 rounded-lg bg-indigo-500/20 py-1.5 text-xs font-bold text-indigo-300 hover:bg-indigo-500/30 transition-all">
                  Add
                </button>
                <button onClick={() => setShowAddFile(false)}
                  className="flex-1 rounded-lg border border-white/[0.07] py-1.5 text-xs font-bold text-slate-400 hover:text-white transition-all">
                  Cancel
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex-1 overflow-y-auto p-3 space-y-1.5 scrollbar-hide">
          {files.length === 0 ? (
            <div className="py-8 text-center">
              <FolderOpen className="mx-auto mb-2 h-8 w-8 text-slate-600" />
              <p className="text-xs text-slate-600">Add files to give the agent context about your codebase</p>
            </div>
          ) : (
            files.map((f) => (
              <div key={f.path} className="group flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2">
                <FileText className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                <span className="flex-1 truncate text-xs text-slate-300" title={f.path}>{f.path}</span>
                <button onClick={() => removeFile(f.path)}
                  className="hidden group-hover:block text-slate-600 hover:text-red-400">
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main Agent Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-white/[0.06] bg-[#050816]/80 px-4 py-2.5 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-indigo-500 shadow-lg">
              <Brain className="h-4 w-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-black text-white leading-none">AI Coding Agent</p>
              <p className="text-[10px] text-slate-500">Repository-aware · Groq-powered</p>
            </div>
          </div>
          <button onClick={() => setMessages([])}
            className="flex h-8 items-center gap-1.5 rounded-xl border border-white/[0.07] px-3 text-xs font-semibold text-slate-400 hover:text-white transition-all">
            <Trash2 className="h-3 w-3" /> Clear
          </button>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto scrollbar-hide p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center px-4">
              <motion.div
                initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 15 }}
                className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-500 shadow-2xl"
              >
                <Brain className="h-8 w-8 text-white" />
              </motion.div>
              <h2 className="text-xl font-black text-white mb-2">AI Coding Agent</h2>
              <p className="mb-8 max-w-sm text-sm text-slate-400">
                Add your code files on the left, then ask me to analyze, fix, generate, or review your codebase.
              </p>
              <div className="grid grid-cols-2 gap-2 w-full max-w-lg sm:grid-cols-4">
                {AGENT_CAPABILITIES.map((cap) => (
                  <button key={cap.label} onClick={() => sendMessage(cap.prompt)}
                    className="group flex flex-col items-center gap-1.5 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3 text-center transition-all hover:border-purple-500/20 hover:bg-white/[0.06]">
                    <cap.icon className="h-5 w-5 text-purple-400 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-semibold text-slate-400 group-hover:text-white leading-tight">{cap.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <motion.div key={msg.id} variants={fadeUp} initial="hidden" animate="visible"
                className={cn("flex gap-3", msg.role === "user" ? "justify-end" : "justify-start")}
              >
                {msg.role === "assistant" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-indigo-500">
                    <Brain className="h-4 w-4 text-white" />
                  </div>
                )}
                <div className={cn(
                  "max-w-[84%] rounded-2xl px-4 py-3",
                  msg.role === "user"
                    ? "bg-purple-600/15 border border-purple-500/20"
                    : "bg-white/[0.04] border border-white/[0.06]"
                )}>
                  <MessageContent content={msg.content} isStreaming={msg.isStreaming} />
                </div>
              </motion.div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Actions */}
        {messages.length === 0 && files.length > 0 && (
          <div className="flex gap-2 overflow-x-auto px-4 pb-2 scrollbar-hide">
            {AGENT_CAPABILITIES.slice(0, 4).map((cap) => (
              <button key={cap.label} onClick={() => sendMessage(cap.prompt)}
                className="flex shrink-0 items-center gap-1.5 rounded-xl border border-white/[0.07] bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-400 hover:text-white hover:border-purple-500/20 transition-all">
                <cap.icon className="h-3.5 w-3.5 text-purple-400" />
                {cap.label}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="border-t border-white/[0.06] bg-[#050816]/80 p-4 backdrop-blur-xl">
          <div className="flex items-end gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.04] p-3 focus-within:border-purple-500/30 transition-all">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              placeholder={files.length > 0 ? `Ask about your ${files.length} file(s)...` : "Add files above, then ask the agent..."}
              className="auto-resize flex-1 bg-transparent text-sm text-white placeholder:text-slate-600 focus:outline-none resize-none"
              rows={1}
            />
            {isStreaming ? (
              <button onClick={() => abortRef.current?.abort()}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all shrink-0">
                <StopCircle className="h-5 w-5" />
              </button>
            ) : (
              <button onClick={() => sendMessage()} disabled={!input.trim()}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-purple-600 to-indigo-500 text-white shadow-lg disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 active:scale-95 transition-all shrink-0">
                <Send className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

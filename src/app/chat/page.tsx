"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send, Sparkles, Code2, Bug, FileText, Wrench, Gauge, Database,
  GitBranch, Download, Copy, RefreshCw, ChevronDown, Search,
  Pin, Plus, Trash2, MessageSquare, Bot, User, CheckCircle2,
  StopCircle, X, FolderOpen, Network, Regex, Brain,
  ChevronRight, Check, Loader2, MoreHorizontal, Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/contexts/ToastContext";
import { fadeUp } from "@/animations/variants";

// ─── Types ──────────────────────────────────────────────────────────────────
interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  isStreaming?: boolean;
  model?: string;
}
interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  pinned?: boolean;
  folder?: string;
  model?: string;
  createdAt: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────
const MODELS = [
  { id: "llama-3.3-70b-versatile",        name: "Llama 3.3 70B",  desc: "Most capable",  badge: "Best" },
  { id: "deepseek-r1-distill-llama-70b",  name: "DeepSeek R1",    desc: "Reasoning",      badge: "Smart" },
  { id: "qwen/qwen3-32b",                 name: "Qwen3 32B",      desc: "Code focused",   badge: "Code" },
  { id: "mixtral-8x7b-32768",             name: "Mixtral 8x7B",   desc: "Fast & cheap",   badge: "Fast" },
];


const QUICK_ACTIONS = [
  { icon: Code2,   label: "Explain Code",   prompt: "Explain this code step by step:\n\n```\n// paste your code here\n```" },
  { icon: Wrench,  label: "Refactor",        prompt: "Refactor this code for better readability and performance:\n\n```\n// paste your code here\n```" },
  { icon: Bug,     label: "Debug",           prompt: "Find and fix bugs in this code:\n\n```\n// paste your code here\n```" },
  { icon: FileText,label: "Gen Tests",       prompt: "Generate comprehensive unit tests for:\n\n```\n// paste your code here\n```" },
  { icon: Gauge,   label: "Optimize",        prompt: "Optimize this code for performance:\n\n```\n// paste your code here\n```" },
  { icon: Network, label: "Complexity",      prompt: "Analyze time and space complexity:\n\n```\n// paste your code here\n```" },
  { icon: Database,label: "SQL Generator",   prompt: "Generate SQL for this requirement:\n\n" },
  { icon: Regex,   label: "Regex Generator", prompt: "Generate a regex pattern for:\n\n" },
  { icon: GitBranch, label: "Flowchart",     prompt: "Create a mermaid.js flowchart for:\n\n" },
];

function newConvId() { return Math.random().toString(36).substring(2, 11); }
function newMsgId()  { return Math.random().toString(36).substring(2, 11); }

// ─── Markdown Renderer ───────────────────────────────────────────────────────
function MessageContent({ content, isStreaming }: { content: string; isStreaming?: boolean }) {
  const { success } = useToast();

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    success("Copied!", "Code copied to clipboard");
  };

  if (!content) {
    return isStreaming ? <span className="inline-block w-2 h-4 bg-blue-400 animate-pulse rounded" /> : null;
  }

  // Split on code blocks
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2">
      {parts.map((part, i) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          const inner = part.slice(3, -3);
          const newline = inner.indexOf("\n");
          const lang = newline > 0 ? inner.slice(0, newline).trim() : "";
          const code = newline > 0 ? inner.slice(newline + 1) : inner;
          return (
            <div key={i} className="rounded-xl overflow-hidden border border-white/10 bg-[#030712] my-2">
              <div className="flex items-center justify-between px-4 py-2 bg-white/[0.03] border-b border-white/[0.06]">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{lang || "code"}</span>
                <button
                  onClick={() => copyCode(code)}
                  className="flex items-center gap-1.5 text-[10px] text-slate-500 hover:text-white transition-colors"
                >
                  <Copy className="h-3 w-3" /> Copy
                </button>
              </div>
              <pre className="p-4 text-xs overflow-x-auto scrollbar-hide font-mono text-slate-200 leading-relaxed">
                <code>{code.trimEnd()}</code>
              </pre>
            </div>
          );
        }
        // Inline rendering with basic markdown
        const lines = part.split("\n");
        return (
          <div key={i} className="space-y-1.5">
            {lines.map((line, j) => {
              if (!line.trim()) return <br key={j} />;
              // Headers
              if (line.startsWith("### ")) return <h3 key={j} className="text-sm font-black text-white mt-3">{line.slice(4)}</h3>;
              if (line.startsWith("## "))  return <h2 key={j} className="text-base font-black text-white mt-4">{line.slice(3)}</h2>;
              if (line.startsWith("# "))   return <h1 key={j} className="text-lg font-black text-white mt-4">{line.slice(2)}</h1>;
              // List items
              if (line.match(/^[-*] /)) {
                return (
                  <div key={j} className="flex gap-2 text-sm text-slate-300">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                    <span dangerouslySetInnerHTML={{ __html: applyInline(line.slice(2)) }} />
                  </div>
                );
              }
              // Numbered list
              if (line.match(/^\d+\. /)) {
                const num = line.match(/^(\d+)\. /)?.[1];
                return (
                  <div key={j} className="flex gap-2 text-sm text-slate-300">
                    <span className="shrink-0 font-bold text-cyan-400">{num}.</span>
                    <span dangerouslySetInnerHTML={{ __html: applyInline(line.replace(/^\d+\. /, "")) }} />
                  </div>
                );
              }
              // Blockquote
              if (line.startsWith("> ")) {
                return (
                  <div key={j} className="border-l-2 border-blue-500/40 pl-3 text-sm italic text-slate-400">
                    {line.slice(2)}
                  </div>
                );
              }
              return (
                <p key={j} className="text-sm text-slate-200 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: applyInline(line) }}
                />
              );
            })}
          </div>
        );
      })}
      {isStreaming && <span className="inline-block w-2 h-4 bg-blue-400 animate-pulse rounded ml-0.5" />}
    </div>
  );
}

function applyInline(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold text-white">$1</strong>')
    .replace(/\*(.+?)\*/g,     '<em class="italic">$1</em>')
    .replace(/`([^`]+)`/g,     '<code class="bg-white/10 px-1.5 py-0.5 rounded text-xs text-cyan-300 font-mono">$1</code>');
}

// ─── Main Chat Page ───────────────────────────────────────────────────────────
export default function ChatPage() {
  const [conversations, setConversations] = useState<Conversation[]>([
    { id: "1", title: "New Conversation", messages: [], pinned: false, createdAt: new Date().toISOString() },
  ]);
  const [activeId, setActiveId] = useState("1");
  const [input, setInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedModel, setSelectedModel] = useState(MODELS[0].id);
  const [showModelPicker, setShowModelPicker] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const { success, error: showError } = useToast();

  const activeConv = conversations.find((c) => c.id === activeId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConv?.messages.length]);

  const updateConv = useCallback((id: string, updater: (c: Conversation) => Conversation) => {
    setConversations((prev) => prev.map((c) => (c.id === id ? updater(c) : c)));
  }, []);

  const autoResize = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + "px";
    }
  };

  const handleSend = useCallback(async (prompt?: string) => {
    const msg = (prompt || input).trim();
    if (!msg || isGenerating) return;

    const userMsg: Message = { id: newMsgId(), role: "user", content: msg, timestamp: new Date().toISOString() };
    const asstMsg: Message = { id: newMsgId(), role: "assistant", content: "", timestamp: new Date().toISOString(), isStreaming: true, model: selectedModel };
    const convId = activeId;

    updateConv(convId, (c) => ({
      ...c,
      title: c.messages.length === 0 ? msg.slice(0, 45) : c.title,
      messages: [...c.messages, userMsg, asstMsg],
    }));

    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    setIsGenerating(true);
    abortRef.current = new AbortController();

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const history = activeConv?.messages.slice(-10).map((m) => ({ role: m.role, content: m.content })) ?? [];

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/ai/chat/stream`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          body: JSON.stringify({ message: msg, model: selectedModel, history }),
          signal: abortRef.current.signal,
        }
      );

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const lines = decoder.decode(value).split("\n");
          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const data = line.slice(6).trim();
            if (data === "[DONE]") continue;
            try {
              const chunk = JSON.parse(data);
              const token = chunk.choices?.[0]?.delta?.content ?? "";
              if (token) {
                updateConv(convId, (c) => ({
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === asstMsg.id ? { ...m, content: m.content + token } : m
                  ),
                }));
              }
            } catch { /* ignore */ }
          }
        }
      }

      updateConv(convId, (c) => ({
        ...c,
        messages: c.messages.map((m) => m.id === asstMsg.id ? { ...m, isStreaming: false } : m),
      }));
    } catch (err: any) {
      const errMsg = err.name === "AbortError"
        ? "\n\n_Generation stopped._"
        : "Error: Failed to get response. Please try again.";
      updateConv(convId, (c) => ({
        ...c,
        messages: c.messages.map((m) =>
          m.id === asstMsg.id ? { ...m, content: m.content + errMsg, isStreaming: false } : m
        ),
      }));
      if (err.name !== "AbortError") showError("Chat Error", "Failed to connect to AI service");
    } finally {
      setIsGenerating(false);
      abortRef.current = null;
    }
  }, [input, isGenerating, selectedModel, activeId, activeConv, updateConv, showError]);

  const handleStop = () => abortRef.current?.abort();

  const handleRegenerate = () => {
    const msgs = activeConv?.messages ?? [];
    const lastUser = [...msgs].reverse().find((m) => m.role === "user");
    if (!lastUser) return;
    updateConv(activeId, (c) => ({ ...c, messages: c.messages.slice(0, -1) }));
    handleSend(lastUser.content);
  };

  const downloadChat = () => {
    if (!activeConv) return;
    const text = activeConv.messages.map((m) => `${m.role.toUpperCase()}:\n${m.content}`).join("\n\n---\n\n");
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${activeConv.title}.txt`; a.click();
    URL.revokeObjectURL(url);
  };

  const newConversation = () => {
    const id = newConvId();
    setConversations((prev) => [
      { id, title: "New Conversation", messages: [], pinned: false, createdAt: new Date().toISOString() },
      ...prev,
    ]);
    setActiveId(id);
  };

  const filteredConvs = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const pinnedConvs = filteredConvs.filter((c) => c.pinned);
  const regularConvs = filteredConvs.filter((c) => !c.pinned);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <div className="flex h-screen bg-[#050816] text-white overflow-hidden">

      {/* ── Chat Sidebar ── */}
      <AnimatePresence>
        {showSidebar && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }} animate={{ width: 264, opacity: 1 }} exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-shrink-0 border-r border-white/[0.06] bg-[#0a0f22]/80 backdrop-blur-xl flex flex-col overflow-hidden"
          >
            <div className="flex items-center gap-2 border-b border-white/[0.06] p-4">
              <button
                onClick={newConversation}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-500/20 hover:shadow-blue-500/35 transition-all"
              >
                <Plus className="h-4 w-4" /> New Chat
              </button>
            </div>

            {/* Search */}
            <div className="px-3 py-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-600" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search chats..."
                  className="w-full rounded-lg border border-white/[0.07] bg-white/[0.03] py-2 pl-8 pr-3 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500/40"
                />
              </div>
            </div>

            {/* Conversation List */}
            <div className="flex-1 overflow-y-auto scrollbar-hide px-2 pb-4">
              {pinnedConvs.length > 0 && (
                <>
                  <p className="px-2 py-1.5 text-[9px] font-black uppercase tracking-widest text-slate-600">Pinned</p>
                  {pinnedConvs.map((conv) => (
                    <ConvItem key={conv.id} conv={conv} active={conv.id === activeId}
                      onSelect={() => setActiveId(conv.id)}
                      onPin={() => updateConv(conv.id, (c) => ({ ...c, pinned: !c.pinned }))}
                      onDelete={() => { setConversations((p) => p.filter((c) => c.id !== conv.id)); if (activeId === conv.id) setActiveId(conversations[0]?.id ?? "1"); }}
                    />
                  ))}
                  <div className="mx-2 my-2 h-px bg-white/[0.04]" />
                </>
              )}
              {regularConvs.length > 0 && (
                <>
                  {pinnedConvs.length > 0 && <p className="px-2 py-1.5 text-[9px] font-black uppercase tracking-widest text-slate-600">Recents</p>}
                  {regularConvs.map((conv) => (
                    <ConvItem key={conv.id} conv={conv} active={conv.id === activeId}
                      onSelect={() => setActiveId(conv.id)}
                      onPin={() => updateConv(conv.id, (c) => ({ ...c, pinned: !c.pinned }))}
                      onDelete={() => { setConversations((p) => p.filter((c) => c.id !== conv.id)); if (activeId === conv.id) setActiveId(conversations[0]?.id ?? "1"); }}
                    />
                  ))}
                </>
              )}
              {filteredConvs.length === 0 && (
                <p className="px-4 py-6 text-center text-xs text-slate-600">No conversations found</p>
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ── Main Chat Area ── */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Chat Header */}
        <header className="flex items-center justify-between gap-3 border-b border-white/[0.06] bg-[#050816]/80 px-4 py-2.5 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <button onClick={() => setShowSidebar(!showSidebar)} className="text-slate-400 hover:text-white transition-colors">
              <MessageSquare className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500">
                <Brain className="h-3.5 w-3.5 text-white" />
              </div>
              <div>
                <p className="text-sm font-black text-white leading-none">AI Chat</p>
                <p className="text-[10px] text-slate-500">Powered by Groq</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Model Picker */}
            <div className="relative">
              <button
                onClick={() => setShowModelPicker(!showModelPicker)}
                className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/[0.07] transition-all"
              >
                <Sparkles className="h-3.5 w-3.5 text-blue-400" />
                {MODELS.find((m) => m.id === selectedModel)?.name ?? "Model"}
                <ChevronDown className={cn("h-3 w-3 transition-transform", showModelPicker && "rotate-180")} />
              </button>
              <AnimatePresence>
                {showModelPicker && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }}
                    className="absolute right-0 top-full mt-2 w-60 rounded-2xl border border-white/10 bg-[#0a0f22]/95 shadow-2xl backdrop-blur-2xl z-50 overflow-hidden"
                  >
                    {MODELS.map((m) => (
                      <button key={m.id} onClick={() => { setSelectedModel(m.id); setShowModelPicker(false); }}
                        className={cn("flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition-all hover:bg-white/[0.04]",
                          m.id === selectedModel ? "bg-blue-500/10 text-white" : "text-slate-300"
                        )}
                      >
                        <div>
                          <p className="text-xs font-bold">{m.name}</p>
                          <p className="text-[10px] text-slate-500">{m.desc}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-blue-500/15 px-1.5 py-0.5 text-[9px] font-black text-blue-300">{m.badge}</span>
                          {m.id === selectedModel && <Check className="h-3.5 w-3.5 text-blue-400" />}
                        </div>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Action buttons */}
            <button onClick={handleRegenerate} disabled={!activeConv?.messages.length || isGenerating}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.04] text-slate-400 hover:text-white transition-all disabled:opacity-40"
              title="Regenerate last response"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <button onClick={downloadChat} disabled={!activeConv?.messages.length}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.04] text-slate-400 hover:text-white transition-all disabled:opacity-40"
              title="Download chat"
            >
              <Download className="h-3.5 w-3.5" />
            </button>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto scrollbar-hide px-4 py-6 space-y-5">
          {activeConv && activeConv.messages.length === 0 ? (
            <ChatEmptyState onAction={handleSend} />
          ) : (
            activeConv?.messages.map((msg) => (
              <motion.div key={msg.id} variants={fadeUp} initial="hidden" animate="visible"
                className={cn("flex gap-3", msg.role === "user" ? "justify-end" : "justify-start")}
              >
                {msg.role === "assistant" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 shadow-md shadow-blue-500/20">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                )}
                <div className={cn(
                  "max-w-[82%] rounded-2xl px-4 py-3",
                  msg.role === "user"
                    ? "bg-gradient-to-r from-blue-600/20 to-cyan-500/15 border border-blue-500/20"
                    : "bg-white/[0.04] border border-white/[0.06]"
                )}>
                  <MessageContent content={msg.content} isStreaming={msg.isStreaming} />
                  <p className="mt-1.5 text-[9px] text-slate-600">{new Date(msg.timestamp).toLocaleTimeString()}</p>
                </div>
                {msg.role === "user" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-blue-500">
                    <User className="h-4 w-4 text-white" />
                  </div>
                )}
              </motion.div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t border-white/[0.06] bg-[#050816]/80 p-4 backdrop-blur-xl">
          <div className="mx-auto max-w-4xl">
            <div className="relative flex items-end gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.04] p-3 focus-within:border-blue-500/30 transition-all">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => { setInput(e.target.value); autoResize(); }}
                onKeyDown={handleKeyDown}
                placeholder="Ask me anything about coding, system design, debugging..."
                className="auto-resize flex-1 bg-transparent text-sm text-white placeholder:text-slate-600 focus:outline-none resize-none"
                rows={1}
                aria-label="Chat input"
              />
              <div className="flex shrink-0 items-center gap-2">
                {isGenerating ? (
                  <button onClick={handleStop}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all"
                    title="Stop generation"
                  >
                    <StopCircle className="h-5 w-5" />
                  </button>
                ) : (
                  <button onClick={() => handleSend()} disabled={!input.trim()}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:scale-105 active:scale-95"
                    title="Send message (Enter)"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
            <p className="mt-2 text-center text-[10px] text-slate-700">
              Powered by Groq AI · {MODELS.find((m) => m.id === selectedModel)?.name} · Press Shift+Enter for new line
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Conversation Item ────────────────────────────────────────────────────────
function ConvItem({ conv, active, onSelect, onPin, onDelete }: {
  conv: Conversation; active: boolean;
  onSelect: () => void; onPin: () => void; onDelete: () => void;
}) {
  return (
    <div
      className={cn(
        "group relative flex items-center gap-2 rounded-xl px-3 py-2.5 cursor-pointer transition-all mb-0.5",
        active ? "bg-blue-500/15 text-white" : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
      )}
      onClick={onSelect}
    >
      <MessageSquare className="h-3.5 w-3.5 shrink-0" />
      <span className="flex-1 truncate text-xs font-medium">{conv.title}</span>
      {conv.pinned && <Pin className="h-2.5 w-2.5 shrink-0 text-slate-500" />}
      <div className="hidden group-hover:flex items-center gap-1 shrink-0">
        <button onClick={(e) => { e.stopPropagation(); onPin(); }}
          className="rounded p-0.5 text-slate-500 hover:text-white transition-colors"
          title={conv.pinned ? "Unpin" : "Pin"}
        >
          <Pin className="h-2.5 w-2.5" />
        </button>
        <button onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="rounded p-0.5 text-slate-500 hover:text-red-400 transition-colors"
          title="Delete"
        >
          <Trash2 className="h-2.5 w-2.5" />
        </button>
      </div>
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────
function ChatEmptyState({ onAction }: { onAction: (prompt: string) => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center px-4 py-12">
      <motion.div
        initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
        className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 shadow-2xl shadow-blue-500/30"
      >
        <Brain className="h-8 w-8 text-white" />
      </motion.div>
      <motion.h2
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="text-xl font-black text-white mb-2"
      >
        How can I help you today?
      </motion.h2>
      <motion.p
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="mb-8 text-sm text-slate-400 max-w-sm"
      >
        Ask me to explain code, debug issues, refactor, design systems, or generate anything.
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="grid grid-cols-3 gap-2.5 max-w-lg w-full"
      >
        {QUICK_ACTIONS.map((action) => (
          <button
            key={action.label}
            onClick={() => onAction(action.prompt)}
            className="group flex flex-col items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3 text-xs text-slate-400 transition-all hover:bg-white/[0.07] hover:text-white hover:border-blue-500/20"
          >
            <action.icon className="h-5 w-5 text-blue-400 group-hover:scale-110 transition-transform" />
            {action.label}
          </button>
        ))}
      </motion.div>
    </div>
  );
}

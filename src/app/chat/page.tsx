"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bot, Brain, Bug, Code2, Copy, Check, Database,
  Download, FileText, Gauge, GitBranch, MessageSquare,
  MoreHorizontal, Pin, Plus, RefreshCw, Send, Sparkles,
  StopCircle, Trash2, User, ChevronDown, Network, Regex,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/contexts/ToastContext";
import { staggerItem } from "@/animations/variants";

// ─── Types ──────────────────────────────────────────────────────────────────
interface Message { id:string; role:"user"|"assistant"; content:string; timestamp:string; isStreaming?:boolean; model?:string; }
interface Conversation { id:string; title:string; messages:Message[]; pinned?:boolean; createdAt:string; }

// ─── Constants ───────────────────────────────────────────────────────────────
const MODELS = [
  { id:"llama-3.3-70b-versatile",       name:"Llama 3.3 70B", badge:"Best",  color:"bg-blue-500/20 text-blue-300 border-blue-500/20"     },
  { id:"deepseek-r1-distill-llama-70b", name:"DeepSeek R1",   badge:"Smart", color:"bg-purple-500/20 text-purple-300 border-purple-500/20" },
  { id:"qwen-2.5-72b",                  name:"Qwen 2.5 72B",  badge:"Code",  color:"bg-cyan-500/20 text-cyan-300 border-cyan-500/20"       },
  { id:"mixtral-8x7b-32768",            name:"Mixtral 8x7B",  badge:"Fast",  color:"bg-emerald-500/20 text-emerald-300 border-emerald-500/20" },
];

const QUICK_ACTIONS = [
  { icon:Code2,    label:"Explain Code",  prompt:"Explain this code step by step:\n\n```\n// paste here\n```" },
  { icon:FileText, label:"Refactor",      prompt:"Refactor this code for clarity:\n\n```\n// paste here\n```" },
  { icon:Bug,      label:"Debug",         prompt:"Find and fix bugs:\n\n```\n// paste here\n```" },
  { icon:FileText, label:"Gen Tests",     prompt:"Generate unit tests:\n\n```\n// paste here\n```" },
  { icon:Gauge,    label:"Optimize",      prompt:"Optimize for performance:\n\n```\n// paste here\n```" },
  { icon:Network,  label:"Complexity",    prompt:"Analyze time & space complexity:\n\n```\n// paste here\n```" },
  { icon:Database, label:"SQL",           prompt:"Generate SQL query for:\n\n" },
  { icon:Regex,    label:"Regex",         prompt:"Generate regex pattern for:\n\n" },
  { icon:GitBranch,label:"Flowchart",     prompt:"Create a mermaid flowchart for:\n\n" },
];

// ─── Typing indicator ─────────────────────────────────────────────────────
function TypingIndicator() {
  return (
    <div className="flex gap-3">
      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 shadow-md shrink-0">
        <Bot className="h-4 w-4 text-white" />
      </div>
      <div className="flex items-center gap-1.5 rounded-2xl border border-white/[0.07] bg-white/[0.04] px-4 py-3">
        <div className="typing-dot" />
        <div className="typing-dot" />
        <div className="typing-dot" />
      </div>
    </div>
  );
}

// ─── Code block with animated copy ────────────────────────────────────────
function CodeBlock({ lang, code }: { lang:string; code:string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div className="rounded-xl overflow-hidden border border-white/[0.08] bg-[#030712] my-2.5">
      <div className="flex items-center justify-between px-4 py-2 bg-white/[0.03] border-b border-white/[0.06]">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{lang || "code"}</span>
        <motion.button onClick={copy} whileTap={{ scale:.92 }}
          className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 hover:text-white transition-colors">
          <AnimatePresence mode="wait" initial={false}>
            {copied
              ? <motion.span key="check" initial={{ scale:0 }} animate={{ scale:1 }} exit={{ scale:0 }} className="text-emerald-400 flex items-center gap-1"><Check className="h-3 w-3" /> Copied!</motion.span>
              : <motion.span key="copy"  initial={{ scale:0 }} animate={{ scale:1 }} exit={{ scale:0 }} className="flex items-center gap-1"><Copy className="h-3 w-3" /> Copy</motion.span>}
          </AnimatePresence>
        </motion.button>
      </div>
      <pre className="p-4 text-xs overflow-x-auto scrollbar-hide font-mono text-slate-200 leading-relaxed"><code>{code.trimEnd()}</code></pre>
    </div>
  );
}

// ─── Message renderer ──────────────────────────────────────────────────────
function MessageContent({ content, isStreaming }: { content:string; isStreaming?:boolean }) {
  if (!content) return isStreaming ? <span className="inline-block w-2 h-4 bg-blue-400 animate-pulse rounded" /> : null;
  const parts = content.split(/(```[\s\S]*?```)/g);
  return (
    <div className="space-y-2">
      {parts.map((part, i) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          const inner = part.slice(3, -3);
          const nl = inner.indexOf("\n");
          return <CodeBlock key={i} lang={nl > 0 ? inner.slice(0,nl).trim() : ""} code={nl > 0 ? inner.slice(nl+1) : inner} />;
        }
        return (
          <div key={i} className="space-y-1.5 text-sm text-slate-200 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: part
              .replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold text-white">$1</strong>')
              .replace(/`([^`]+)`/g, '<code class="bg-white/10 px-1.5 py-0.5 rounded text-xs text-cyan-300 font-mono">$1</code>')
              .replace(/^### (.+)/gm, '<h3 class="text-sm font-black text-white mt-3">$1</h3>')
              .replace(/^## (.+)/gm,  '<h2 class="text-base font-black text-white mt-4">$1</h2>')
              .replace(/^- (.+)/gm,   '<div class="flex gap-2"><span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400 inline-block"></span><span>$1</span></div>')
            }}
          />
        );
      })}
      {isStreaming && <span className="inline-block w-2 h-4 bg-blue-400 animate-pulse rounded ml-0.5" />}
    </div>
  );
}

// ─── Conversation item ─────────────────────────────────────────────────────
function ConvItem({ conv, active, onSelect, onPin, onDelete }: {
  conv:Conversation; active:boolean;
  onSelect:()=>void; onPin:()=>void; onDelete:()=>void;
}) {
  return (
    <div onClick={onSelect}
      className={cn("group relative flex items-center gap-2 rounded-xl px-3 py-2.5 cursor-pointer transition-all mb-0.5",
        active ? "bg-blue-500/15 text-white border border-blue-500/15" : "text-slate-400 hover:bg-white/[0.04] hover:text-white")}>
      <MessageSquare className="h-3.5 w-3.5 shrink-0" />
      <span className="flex-1 truncate text-xs font-medium">{conv.title}</span>
      {conv.pinned && <Pin className="h-2.5 w-2.5 shrink-0 text-slate-600" />}
      <div className="hidden group-hover:flex items-center gap-1 shrink-0">
        <button onClick={e=>{e.stopPropagation();onPin();}} className="rounded p-0.5 text-slate-600 hover:text-white" title={conv.pinned?"Unpin":"Pin"}><Pin className="h-2.5 w-2.5"/></button>
        <button onClick={e=>{e.stopPropagation();onDelete();}} className="rounded p-0.5 text-slate-600 hover:text-red-400" title="Delete"><Trash2 className="h-2.5 w-2.5"/></button>
      </div>
    </div>
  );
}

// ─── Empty state ───────────────────────────────────────────────────────────
function EmptyChat({ onAction }: { onAction:(p:string)=>void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-4 py-12 text-center">
      <motion.div initial={{ scale:0 }} animate={{ scale:1 }} transition={{ type:"spring", stiffness:200, damping:14 }}
        className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 shadow-2xl shadow-blue-500/30">
        <Brain className="h-8 w-8 text-white" />
      </motion.div>
      <motion.h2 initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay:.1 }} className="text-xl font-black text-white mb-2">
        How can I help?
      </motion.h2>
      <motion.p initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay:.15 }} className="text-sm text-slate-400 max-w-sm mb-8">
        Ask me to explain code, debug, refactor, design systems, or generate anything.
      </motion.p>
      <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay:.2 }}
        className="grid grid-cols-3 gap-2 max-w-lg w-full">
        {QUICK_ACTIONS.map(a => (
          <button key={a.label} onClick={() => onAction(a.prompt)}
            className="group flex flex-col items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3 text-xs text-slate-400 transition-all hover:bg-white/[0.07] hover:text-white hover:border-blue-500/20">
            <a.icon className="h-5 w-5 text-blue-400 group-hover:scale-110 transition-transform" />
            {a.label}
          </button>
        ))}
      </motion.div>
    </div>
  );
}

// ─── Main page ─────────────────────────────────────────────────────────────
export default function ChatPage() {
  const [convs,   setConvs]   = useState<Conversation[]>([{ id:"1", title:"New Conversation", messages:[], createdAt:new Date().toISOString() }]);
  const [activeId,setActiveId]= useState("1");
  const [input,   setInput]   = useState("");
  const [generating,setGen]   = useState(false);
  const [showTyping,setTyping]= useState(false);
  const [model,   setModel]   = useState(MODELS[0].id);
  const [showSidebar,setSidebar]=useState(true);
  const [showModelPicker,setMP]=useState(false);
  const endRef      = useRef<HTMLDivElement>(null);
  const textRef     = useRef<HTMLTextAreaElement>(null);
  const abortRef    = useRef<AbortController|null>(null);
  const { success, error: showError } = useToast();

  const active = convs.find(c=>c.id===activeId);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior:"smooth" }); }, [active?.messages.length]);

  const updateConv = useCallback((id:string, fn:(c:Conversation)=>Conversation) => {
    setConvs(prev=>prev.map(c=>c.id===id?fn(c):c));
  }, []);

  const autoResize = () => {
    const t = textRef.current;
    if (t) { t.style.height="auto"; t.style.height=Math.min(t.scrollHeight,180)+"px"; }
  };

  const send = useCallback(async (prompt?:string) => {
    const msg = (prompt || input).trim();
    if (!msg || generating) return;
    const userMsg:Message = { id:Math.random().toString(36).slice(2), role:"user", content:msg, timestamp:new Date().toISOString() };
    const asstId = Math.random().toString(36).slice(2);
    const asstMsg:Message = { id:asstId, role:"assistant", content:"", timestamp:new Date().toISOString(), isStreaming:true, model };
    const cid = activeId;

    updateConv(cid, c=>({ ...c, title:c.messages.length===0?msg.slice(0,40):c.title, messages:[...c.messages,userMsg,asstMsg] }));
    setInput(""); if(textRef.current) textRef.current.style.height="auto";
    setGen(true); setTyping(true);
    abortRef.current = new AbortController();

    try {
      const token = typeof window!=="undefined"?localStorage.getItem("token"):null;
      const history = active?.messages.slice(-10).map(m=>({role:m.role,content:m.content}))??[];
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL||"http://localhost:8000/api"}/ai/chat/stream`, {
        method:"POST",
        headers:{"Content-Type":"application/json",...(token?{Authorization:`Bearer ${token}`}:{})},
        body:JSON.stringify({message:msg,model,history}),
        signal:abortRef.current.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setTyping(false);
      const reader=res.body?.getReader(); const dec=new TextDecoder();
      if(reader){
        while(true){
          const {done,value}=await reader.read(); if(done)break;
          for(const line of dec.decode(value).split("\n")){
            if(!line.startsWith("data: "))continue;
            const d=line.slice(6).trim(); if(d==="[DONE]")continue;
            try{
              const t=JSON.parse(d).choices?.[0]?.delta?.content??"";
              if(t) updateConv(cid,c=>({...c,messages:c.messages.map(m=>m.id===asstId?{...m,content:m.content+t}:m)}));
            }catch{}
          }
        }
      }
      updateConv(cid,c=>({...c,messages:c.messages.map(m=>m.id===asstId?{...m,isStreaming:false}:m)}));
    } catch(err:any){
      setTyping(false);
      const errTxt=err.name==="AbortError"?"\n\n_Generation stopped._":"Error: Failed to connect.";
      updateConv(cid,c=>({...c,messages:c.messages.map(m=>m.id===asstId?{...m,content:m.content+errTxt,isStreaming:false}:m)}));
      if(err.name!=="AbortError") showError("Chat Error","Failed to connect to AI service");
    } finally {
      setGen(false); setTyping(false); abortRef.current=null;
    }
  },[input,generating,model,activeId,active,updateConv,showError]);

  const regenerate=()=>{
    const msgs=active?.messages??[];
    const last=[...msgs].reverse().find(m=>m.role==="user");
    if(!last)return;
    updateConv(activeId,c=>({...c,messages:c.messages.slice(0,-1)}));
    send(last.content);
  };

  const download=()=>{
    if(!active)return;
    const txt=active.messages.map(m=>`${m.role.toUpperCase()}:\n${m.content}`).join("\n\n---\n\n");
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([txt],{type:"text/plain"}));
    a.download=`${active.title}.txt`; a.click();
  };

  const newConv=()=>{
    const id=Math.random().toString(36).slice(2);
    setConvs(p=>[{id,title:"New Conversation",messages:[],createdAt:new Date().toISOString()},...p]);
    setActiveId(id);
  };

  return (
    <div className="flex h-screen bg-[#050816] text-white overflow-hidden">
      {/* ── Chat sidebar ────────────────────────────────────── */}
      <AnimatePresence>
        {showSidebar && (
          <motion.aside initial={{width:0,opacity:0}} animate={{width:256,opacity:1}} exit={{width:0,opacity:0}} transition={{duration:.2}}
            className="flex-shrink-0 border-r border-white/[0.06] bg-[#070a1a]/80 backdrop-blur-xl flex flex-col overflow-hidden">
            <div className="p-3 border-b border-white/[0.06]">
              <button onClick={newConv}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 py-2.5 text-xs font-bold text-white shadow-lg hover:shadow-blue-500/30 transition-all">
                <Plus className="h-3.5 w-3.5" /> New Chat
              </button>
            </div>
            <div className="flex-1 overflow-y-auto scrollbar-hide p-2">
              {[...convs.filter(c=>c.pinned), ...convs.filter(c=>!c.pinned)].map(conv=>(
                <ConvItem key={conv.id} conv={conv} active={conv.id===activeId}
                  onSelect={()=>setActiveId(conv.id)}
                  onPin={()=>setConvs(p=>p.map(c=>c.id===conv.id?{...c,pinned:!c.pinned}:c))}
                  onDelete={()=>{setConvs(p=>p.filter(c=>c.id!==conv.id)); if(activeId===conv.id)setActiveId(convs[0]?.id??"1");}}
                />
              ))}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ── Main ────────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Header */}
        <header className="flex items-center justify-between gap-3 border-b border-white/[0.06] bg-[#050816]/80 px-4 py-2.5 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <button onClick={()=>setSidebar(v=>!v)} className="text-slate-500 hover:text-white transition-colors"><MessageSquare className="h-5 w-5"/></button>
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500">
                <Brain className="h-3.5 w-3.5 text-white" />
              </div>
              <div><p className="text-sm font-black text-white leading-none">AI Chat</p><p className="text-[10px] text-slate-500">Groq-powered</p></div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Model picker */}
            <div className="relative">
              <button onClick={()=>setMP(v=>!v)}
                className="flex items-center gap-1.5 rounded-xl border border-white/[0.07] bg-white/[0.04] px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/[0.07] transition-all">
                <Sparkles className="h-3 w-3 text-blue-400" />
                {MODELS.find(m=>m.id===model)?.name}
                <ChevronDown className={cn("h-2.5 w-2.5 transition-transform", showModelPicker&&"rotate-180")} />
              </button>
              <AnimatePresence>
                {showModelPicker && (
                  <motion.div initial={{opacity:0,y:4}} animate={{opacity:1,y:0}} exit={{opacity:0,y:4}}
                    className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-white/10 bg-[#0a0e22]/95 shadow-2xl backdrop-blur-2xl z-50 overflow-hidden">
                    {MODELS.map(m=>(
                      <button key={m.id} onClick={()=>{setModel(m.id);setMP(false);}}
                        className={cn("flex w-full items-center justify-between gap-2 px-4 py-3 text-left hover:bg-white/[0.04] transition-all", m.id===model?"bg-blue-500/10 text-white":"text-slate-300")}>
                        <div><p className="text-xs font-bold">{m.name}</p></div>
                        <span className={cn("rounded-md border px-1.5 py-0.5 text-[9px] font-black", m.color)}>{m.badge}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <button onClick={regenerate} disabled={!active?.messages.length||generating}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.04] text-slate-400 hover:text-white disabled:opacity-40 transition-all" title="Regenerate"><RefreshCw className="h-3.5 w-3.5"/></button>
            <button onClick={download} disabled={!active?.messages.length}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.04] text-slate-400 hover:text-white disabled:opacity-40 transition-all" title="Download"><Download className="h-3.5 w-3.5"/></button>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto scrollbar-hide px-4 py-6 space-y-5">
          {active && active.messages.length === 0 ? (
            <EmptyChat onAction={send} />
          ) : (
            <>
              {active?.messages.map((msg,i) => (
                <motion.div key={msg.id}
                  initial={{ opacity:0, y:14, scale:.98 }}
                  animate={{ opacity:1, y:0,  scale:1 }}
                  transition={{ duration:.22, ease:[.25,.1,.25,1], delay: i===active.messages.length-1 ? 0 : 0 }}
                  className={cn("flex gap-3", msg.role==="user"?"justify-end":"justify-start")}>
                  {msg.role==="assistant" && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 shadow-md shadow-blue-500/20">
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                  )}
                  <div className={cn("max-w-[84%] rounded-2xl px-4 py-3",
                    msg.role==="user"
                      ? "bg-gradient-to-r from-blue-600/20 to-cyan-500/15 border border-blue-500/20"
                      : "bg-white/[0.04] border border-white/[0.06]")}>
                    <MessageContent content={msg.content} isStreaming={msg.isStreaming} />
                    <p className="mt-1.5 text-[9px] text-slate-700">{new Date(msg.timestamp).toLocaleTimeString()}</p>
                  </div>
                  {msg.role==="user" && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-blue-500">
                      <User className="h-4 w-4 text-white" />
                    </div>
                  )}
                </motion.div>
              ))}
              {showTyping && <TypingIndicator />}
            </>
          )}
          <div ref={endRef} />
        </div>

        {/* Input */}
        <div className="border-t border-white/[0.06] bg-[#050816]/80 p-4 backdrop-blur-xl">
          <div className="mx-auto max-w-4xl">
            <div className="relative flex items-end gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.04] p-3 focus-within:border-blue-500/30 transition-all">
              <textarea ref={textRef} value={input}
                onChange={e=>{setInput(e.target.value);autoResize();}}
                onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}}
                placeholder="Ask me anything about coding, systems, debugging…"
                className="auto-resize flex-1 bg-transparent text-sm text-white placeholder:text-slate-600 focus:outline-none resize-none"
                rows={1} aria-label="Chat message" />
              <div className="flex shrink-0 items-center">
                {generating ? (
                  <motion.button whileTap={{scale:.9}} onClick={()=>abortRef.current?.abort()}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all">
                    <StopCircle className="h-5 w-5" />
                  </motion.button>
                ) : (
                  <motion.button whileHover={{scale:1.06}} whileTap={{scale:.93}}
                    onClick={()=>send()} disabled={!input.trim()}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-500/25 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                    data-cursor="Send">
                    <Send className="h-4 w-4" />
                  </motion.button>
                )}
              </div>
            </div>
            <p className="mt-2 text-center text-[10px] text-slate-700">
              {MODELS.find(m=>m.id===model)?.name} · Shift+Enter for new line
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

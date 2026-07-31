"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft, CheckCircle2, AlertTriangle, Lightbulb, MessageCircle,
  Send, Loader2, Copy, Check, ThumbsUp, ThumbsDown, Flame, Heart, Sparkles, Award, RefreshCw, Edit2, Trash2, Share2, Download
} from "lucide-react";
import {
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, Radar
} from "recharts";
import { Card, CardHeader, Badge, Avatar, Button, EmptyState, Skeleton } from "@/components/ui";
import { interviewService } from "@/services/interviewService";
import { getScoreColor, getScoreBg } from "@/lib/utils";
import { useToast } from "@/contexts/ToastContext";
import { fadeUp, slideUp, scaleIn } from "@/animations/variants";
import type { InterviewDetail, FollowUpResponse } from "@/types";

interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  hints?: string[];
  concepts?: string[];
  reactions?: string[];
  timestamp?: string;
}

export default function FeedbackPage() {
  const params = useParams();
  const router = useRouter();
  const { success, error: showError, info } = useToast();
  const id = Number(params.id);

  const [interview, setInterview] = useState<InterviewDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [askingFollowUp, setAskingFollowUp] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    interviewService.getById(id)
      .then((res) => {
        setInterview(res);
        setMessages([
          {
            id: "welcome",
            sender: "ai",
            text: `Welcome! I have evaluated your design architecture for the "${res.challenge_title}" challenge. You scored an overall ${Math.round(res.score?.overall_score ?? 0)}%. Review the radar index and lists below. Click on any prompt suggestions or type your questions below to deep dive.`,
            timestamp: new Date().toISOString(),
          }
        ]);
      })
      .catch(() => router.push("/history"))
      .finally(() => setLoading(false));
  }, [id, router]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, askingFollowUp]);

  if (loading) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-36 rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!interview) return null;

  const score = interview.score;
  const feedback = interview.feedback;

  const radarData = score
    ? [
        { category: "Architecture", score: score.architecture_score },
        { category: "Database", score: score.database_score },
        { category: "Scalability", score: score.scalability_score },
        { category: "Availability", score: score.availability_score },
        { category: "Consistency", score: score.consistency_score },
        { category: "Security", score: score.security_score },
        { category: "API Design", score: score.api_design_score },
        { category: "Cost", score: score.cost_score },
        { category: "Monitoring", score: score.monitoring_score },
      ]
    : [];

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;
    const userMsgId = Math.random().toString(36).substring(2, 9);
    const userMsg: Message = { id: userMsgId, sender: "user", text, timestamp: new Date().toISOString() };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setAskingFollowUp(true);

    try {
      const res = await interviewService.askFollowUp(id, text);
      const aiMsgId = Math.random().toString(36).substring(2, 9);
      const aiMsg: Message = {
        id: aiMsgId,
        sender: "ai",
        text: res.response,
        hints: res.hints,
        concepts: res.key_concepts,
        reactions: [],
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (e) {
      console.error(e);
      showError("Query failed", "The query pipeline timed out. Please try again.");
      setMessages((prev) => [
        ...prev,
        { id: "err", sender: "ai", text: "Apologies, the query pipeline timed out. Please try asking again." }
      ]);
    } finally {
      setAskingFollowUp(false);
    }
  };

  const handleCopyCode = (codeBlock: string, msgId: string) => {
    navigator.clipboard.writeText(codeBlock);
    setCopiedId(msgId);
    success("Copied!", "Code copied to clipboard.");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDeleteMessage = (msgId: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== msgId));
    info("Message deleted", "The message has been removed.");
  };

  const handleStartEdit = (msg: Message) => {
    setEditingId(msg.id);
    setEditText(msg.text);
  };

  const handleSaveEdit = () => {
    if (editingId) {
      setMessages((prev) =>
        prev.map((m) => (m.id === editingId ? { ...m, text: editText } : m))
      );
      setEditingId(null);
      setEditText("");
      success("Message updated", "Your message has been edited.");
    }
  };

  const handleExportConversation = () => {
    const exportText = messages
      .map((m) => `[${m.sender.toUpperCase()}] ${m.timestamp ? new Date(m.timestamp).toLocaleString() : ""}\n${m.text}`)
      .join("\n\n---\n\n");
    const blob = new Blob([exportText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `conversation-${id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    success("Exported!", "Conversation has been downloaded.");
  };

  const handleShareConversation = async () => {
    try {
      await navigator.share({
        title: `CodeMentor - ${interview.challenge_title}`,
        text: `Check out my system design interview feedback! Score: ${Math.round(score?.overall_score ?? 0)}%`,
        url: window.location.href,
      });
    } catch {
      navigator.clipboard.writeText(window.location.href);
      success("Link copied!", "Conversation URL copied to clipboard.");
    }
  };

  const toggleReaction = (msgId: string, emoji: string) => {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id === msgId) {
          const current = m.reactions || [];
          const exists = current.includes(emoji);
          return {
            ...m,
            reactions: exists ? current.filter((r) => r !== emoji) : [...current, emoji]
          };
        }
        return m;
      })
    );
  };

  const renderMessageContent = (msg: Message) => {
    const parts = msg.text.split(/(```[\s\S]*?```)/g);
    return parts.map((part, i) => {
      if (part.startsWith("```")) {
        const lines = part.slice(3, -3).trim().split("\n");
        let language = "javascript";
        if (lines[0] && !lines[0].includes(" ") && lines[0].length < 10) {
          language = lines[0];
          lines.shift();
        }
        const codeContent = lines.join("\n");
        return (
          <div key={i} className="my-3 rounded-xl overflow-hidden border border-white/5 bg-[#050812] font-mono text-xs shadow-inner">
            <div className="h-8 bg-black/40 px-4 flex items-center justify-between text-slate-500 text-[10px] uppercase font-bold border-b border-white/5">
              <Badge variant="default" size="sm">{language}</Badge>
              <button
                onClick={() => handleCopyCode(codeContent, `${msg.id}-${i}`)}
                className="flex items-center gap-1 hover:text-white transition-colors"
              >
                {copiedId === `${msg.id}-${i}` ? (
                  <><Check className="w-3.5 h-3.5 text-emerald-400" /><span>Copied</span></>
                ) : (
                  <><Copy className="w-3.5 h-3.5" /><span>Copy</span></>
                )}
              </button>
            </div>
            <pre className="p-4 overflow-x-auto text-slate-200">
              <code>{codeContent}</code>
            </pre>
          </div>
        );
      }
      return <p key={i} className="whitespace-pre-wrap leading-relaxed">{part}</p>;
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 font-sans pb-16">
      {/* Back navigation */}
      <button
        onClick={() => router.push("/history")}
        className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-xs font-bold uppercase tracking-wider"
      >
        <ArrowLeft className="w-4 h-4 text-cyan-400" /> Back to History
      </button>

      {/* Header and Grade Overview */}
      <motion.div initial="hidden" animate="visible" variants={fadeUp}>
        <Card className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className={`w-28 h-28 rounded-3xl border-2 flex flex-col items-center justify-center shrink-0 shadow-lg ${getScoreBg(score?.overall_score ?? 0)}`}>
              <span className={`text-4xl font-black ${getScoreColor(score?.overall_score ?? 0)}`}>
                {Math.round(score?.overall_score ?? 0)}
              </span>
              <span className="text-[10px] text-slate-400 font-extrabold uppercase mt-1 tracking-wider">Score</span>
            </div>
            <div className="flex-1 text-center md:text-left space-y-2">
              <Badge variant="primary" size="sm">Evaluation Result</Badge>
              <h1 className="text-2xl md:text-3xl font-black text-white">{interview.challenge_title}</h1>
              {feedback?.overall_feedback && (
                <p className="text-sm text-slate-300 leading-relaxed">{feedback.overall_feedback}</p>
              )}
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Score Radar Chart breakdown */}
      {radarData.length > 0 && (
        <motion.div initial="hidden" animate="visible" variants={fadeUp}>
          <Card className="p-6">
            <h3 className="text-base font-bold mb-4 tracking-tight text-slate-300">Design Index Breakdown</h3>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-7">
                <ResponsiveContainer width="100%" height={320}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(255,255,255,0.06)" />
                    <PolarAngleAxis dataKey="category" tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 700 }} />
                    <PolarRadiusAxis tick={false} axisLine={false} domain={[0, 100]} />
                    <Radar name="Score" dataKey="score" stroke="#6366F1" fill="#6366F1" fillOpacity={0.2} strokeWidth={2} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <div className="md:col-span-5 grid grid-cols-3 gap-2">
                {radarData.map((item) => (
                  <div key={item.category} className="text-center p-2.5 rounded-xl bg-white/5 border border-white/5">
                    <p className={`text-base font-black ${getScoreColor(item.score)}`}>{Math.round(item.score)}</p>
                    <p className="text-[9px] text-slate-500 font-bold uppercase mt-1 truncate">{item.category}</p>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div initial="hidden" animate="visible" variants={fadeUp}>
          <Card className="p-6 border-emerald-500/10 bg-emerald-500/[0.02]">
            <h3 className="flex items-center gap-2 text-base font-black mb-4 text-emerald-400 uppercase tracking-wider">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Strengths Checklist</span>
            </h3>
            <ul className="space-y-3.5">
              {feedback?.strengths?.map((s, i) => (
                <li key={i} className="flex gap-2 text-xs md:text-sm text-slate-300 leading-relaxed">
                  <span className="text-emerald-400 font-black shrink-0">✓</span>
                  <span>{s}</span>
                </li>
              )) || <li className="text-sm text-slate-500">No strengths registered.</li>}
            </ul>
          </Card>
        </motion.div>

        <motion.div initial="hidden" animate="visible" variants={fadeUp}>
          <Card className="p-6 border-amber-500/10 bg-amber-500/[0.02]">
            <h3 className="flex items-center gap-2 text-base font-black mb-4 text-amber-400 uppercase tracking-wider">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
              <span>Weaknesses Alert</span>
            </h3>
            <ul className="space-y-3.5">
              {feedback?.weaknesses?.map((w, i) => (
                <li key={i} className="flex gap-2 text-xs md:text-sm text-slate-300 leading-relaxed">
                  <span className="text-amber-400 font-bold shrink-0">!</span>
                  <span>{w}</span>
                </li>
              )) || <li className="text-sm text-slate-500">No weaknesses registered.</li>}
            </ul>
          </Card>
        </motion.div>
      </div>

      {/* Recommendations */}
      <motion.div initial="hidden" animate="visible" variants={fadeUp}>
        <Card className="p-6 border-indigo-500/10 bg-indigo-500/[0.02]">
          <h3 className="flex items-center gap-2 text-base font-black mb-4 text-cyan-400 uppercase tracking-wider">
            <Lightbulb className="w-5 h-5 text-cyan-400 shrink-0" />
            <span>Actionable Architect Recommendations</span>
          </h3>
          <ul className="space-y-3">
            {feedback?.recommendations?.map((r, i) => (
              <li key={i} className="flex gap-3 text-xs md:text-sm text-slate-300 p-3.5 rounded-xl bg-white/5 border border-white/5 leading-relaxed">
                <span className="text-indigo-400 font-black">{i + 1}.</span>
                <span>{r}</span>
              </li>
            )) || <li className="text-sm text-slate-500">No suggestions recorded.</li>}
          </ul>
        </Card>
      </motion.div>

      {/* AI Chat Mentor Workspace */}
      <motion.div initial="hidden" animate="visible" variants={slideUp}>
        <Card className="p-6 flex flex-col gap-4 bg-[#0a0d1a]/50">
          <div className="border-b border-white/5 pb-4 flex justify-between items-center">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-indigo-400" />
                <span>AI System Design Mentor Chat</span>
              </h3>
              <p className="text-[10px] text-slate-400">Ask arbitrary follow-up queries or select suggestions below</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportConversation}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.055] text-slate-400 hover:text-white transition-colors"
                aria-label="Export conversation"
                title="Export conversation"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={handleShareConversation}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.055] text-slate-400 hover:text-white transition-colors"
                aria-label="Share conversation"
                title="Share conversation"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <Badge variant="success" size="sm" dot>Active Session</Badge>
            </div>
          </div>

          {/* Messages */}
          <div className="h-[350px] overflow-y-auto pr-2 space-y-4 font-sans text-sm">
            {messages.map((msg) => {
              const isAI = msg.sender === "ai";
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 items-end ${isAI ? "justify-start" : "justify-end"}`}
                >
                  {isAI && <Avatar name="AI" size="sm" className="bg-gradient-to-br from-indigo-500 to-cyan-500" />}

                  <div className="flex flex-col gap-1.5 max-w-[80%]">
                    <div
                      className={`p-4 rounded-2xl shadow-md ${
                        isAI
                          ? "bg-[#0b0f24]/90 text-slate-200 border border-white/5 rounded-bl-sm"
                          : "bg-gradient-to-br from-indigo-500 to-indigo-600 text-white rounded-br-sm"
                      }`}
                    >
                      {editingId === msg.id ? (
                        <div className="space-y-2">
                          <textarea
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            className="w-full bg-black/30 border border-white/10 rounded-lg p-2 text-sm text-white"
                            rows={3}
                          />
                          <div className="flex gap-2">
                            <Button size="xs" variant="gradient" onClick={handleSaveEdit}>Save</Button>
                            <Button size="xs" variant="ghost" onClick={() => setEditingId(null)}>Cancel</Button>
                          </div>
                        </div>
                      ) : (
                        renderMessageContent(msg)
                      )}

                      {isAI && msg.hints && msg.hints.length > 0 && (
                        <div className="mt-3.5 pt-3.5 border-t border-white/5 space-y-1.5 text-xs text-slate-400">
                          <p className="font-extrabold text-[10px] uppercase text-cyan-400 tracking-wider">💡 Mentorship hints:</p>
                          <ul className="space-y-1 pl-1 list-disc list-inside">
                            {msg.hints.map((hint, j) => <li key={j}>{hint}</li>)}
                          </ul>
                        </div>
                      )}

                      {isAI && msg.concepts && msg.concepts.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {msg.concepts.map((concept, j) => (
                            <Badge key={j} variant="info" size="sm">{concept}</Badge>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Message actions */}
                    {!editingId && (
                      <div className="flex items-center gap-1 ml-1 text-slate-500 text-[10px]">
                        {msg.timestamp && (
                          <span className="text-slate-600">
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                        {isAI && msg.id !== "welcome" && (
                          <>
                            <button onClick={() => toggleReaction(msg.id, "👍")} className={`hover:text-white transition-colors p-0.5 ${msg.reactions?.includes("👍") ? "text-cyan-400 scale-110" : ""}`}>👍</button>
                            <button onClick={() => toggleReaction(msg.id, "👎")} className={`hover:text-white transition-colors p-0.5 ${msg.reactions?.includes("👎") ? "text-rose-400 scale-110" : ""}`}>👎</button>
                            <button onClick={() => toggleReaction(msg.id, "🔥")} className={`hover:text-white transition-colors p-0.5 ${msg.reactions?.includes("🔥") ? "text-amber-400 scale-110" : ""}`}>🔥</button>
                            <button onClick={() => toggleReaction(msg.id, "❤️")} className={`hover:text-white transition-colors p-0.5 ${msg.reactions?.includes("❤️") ? "text-pink-400 scale-110" : ""}`}>❤️</button>
                          </>
                        )}
                        {!isAI && (
                          <>
                            <button onClick={() => handleStartEdit(msg)} className="hover:text-white transition-colors p-0.5" aria-label="Edit message">
                              <Edit2 className="w-3 h-3" />
                            </button>
                            <button onClick={() => handleDeleteMessage(msg.id)} className="hover:text-rose-400 transition-colors p-0.5" aria-label="Delete message">
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  {!isAI && <Avatar name="ME" size="sm" className="bg-indigo-900 border border-indigo-500/30" />}
                </motion.div>
              );
            })}

            {/* Typing Indicator */}
            <AnimatePresence>
              {askingFollowUp && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex gap-3 items-end"
                >
                  <Avatar name="AI" size="sm" className="bg-gradient-to-br from-indigo-500 to-cyan-500" />
                  <div className="p-4 rounded-2xl bg-[#0b0f24]/90 text-slate-400 border border-white/5 rounded-bl-sm flex items-center gap-2">
                    <div className="flex gap-1">
                      <motion.span animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0 }} className="w-2 h-2 bg-cyan-400 rounded-full" />
                      <motion.span animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.15 }} className="w-2 h-2 bg-cyan-400 rounded-full" />
                      <motion.span animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.3 }} className="w-2 h-2 bg-cyan-400 rounded-full" />
                    </div>
                    <span className="text-xs">AI Mentor is drafting response...</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div ref={chatEndRef} />
          </div>

          {/* Prompt Suggestions */}
          {feedback?.follow_up_questions && feedback.follow_up_questions.length > 0 && (
            <div className="space-y-1.5 border-t border-white/5 pt-3.5">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Suggested prompts:</span>
              <div className="flex gap-2 overflow-x-auto pb-1 max-w-full">
                {feedback.follow_up_questions.map((q, i) => (
                  <button
                    key={i}
                    disabled={askingFollowUp}
                    onClick={() => handleSendMessage(q)}
                    className="px-3.5 py-1.5 rounded-xl border border-indigo-500/10 hover:border-indigo-500/30 bg-[#050816]/70 text-slate-300 hover:text-white transition-all text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputValue);
            }}
            className="flex items-center gap-2 border border-white/5 bg-[#050816]/80 rounded-xl px-4 py-2.5 shadow-inner mt-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask AI Mentor anything..."
              disabled={askingFollowUp}
              className="flex-1 bg-transparent border-none outline-none text-slate-200 text-sm placeholder-slate-500"
            />
            <button
              type="submit"
              disabled={askingFollowUp || !inputValue.trim()}
              className="p-2 text-cyan-400 hover:text-white disabled:opacity-30 disabled:hover:text-cyan-400 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}
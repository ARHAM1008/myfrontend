"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useParams } from "next/navigation";
import {
  Database, Server, Shield, Cpu, Globe, Radio,
  HardDrive, BarChart3, Send, Save, ArrowLeft, ArrowRight, Loader2, Sparkles, AlertCircle, CheckCircle2, ChevronRight
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { challengeService } from "@/services/challengeService";
import { interviewService } from "@/services/interviewService";
import { getDifficultyColor } from "@/lib/utils";
import type { Challenge, InterviewSubmission } from "@/types";

const CHOICES = {
  database: ["PostgreSQL", "MySQL", "MongoDB", "Cassandra", "DynamoDB"],
  cache: ["Redis", "Memcached", "None"],
  auth: ["JWT", "OAuth", "Session"],
  architecture: ["Monolith", "Microservices", "Serverless"],
  communication: ["REST", "gRPC", "WebSocket"],
  storage: ["AWS S3", "Local Storage"],
  queue: ["Kafka", "RabbitMQ", "None"],
  monitoring: ["Prometheus", "Grafana", "ELK Stack"],
};

type InterviewForm = Omit<InterviewSubmission, "challenge_id">;
type ChoiceKey = keyof typeof CHOICES;
type ChoiceFieldKey = Extract<keyof InterviewForm, `${ChoiceKey}_choice`>;
type ExplanationFieldKey = Exclude<keyof InterviewForm, ChoiceFieldKey>;

const TEXT_FIELDS: Array<{ key: ExplanationFieldKey; label: string; placeholder: string }> = [
  { key: "architecture_explanation", label: "Architecture Explanation", placeholder: "Explain your database partitioning, caching strategy, and queue placement. Why this layout?" },
  { key: "api_design", label: "API Design & Payload", placeholder: "Describe key endpoint structures, request/response formats, and protocol choices." },
  { key: "scaling_strategy", label: "Scaling & Replication Strategy", placeholder: "Detail how your cache replicates, DB partitions (shards/indexes), and handles millions of users." },
  { key: "database_design", label: "Database Schema & Relationships", placeholder: "Describe structural tables, columns, query performance keys, or document structures." },
  { key: "failure_handling", label: "Fault Tolerance & Failures", placeholder: "What happens when network partitions hit? Fallback, retries, write-ahead logs?" },
  { key: "security_design", label: "Security & Encryption Model", placeholder: "Detail authorization middleware, credential protection, token structures, and rate limits." },
  { key: "cost_optimization", label: "Resource Cost Analysis", placeholder: "How do you control hardware overhead? Spot instances, auto-scale policies?" },
];

export default function InterviewPage() {
  const params = useParams();
  const router = useRouter();
  const challengeId = Number(params.id);

  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(0); // 0: overview, 1: choices, 2: explanations

  const [form, setForm] = useState<InterviewForm>({
    database_choice: "",
    cache_choice: "",
    auth_choice: "",
    architecture_choice: "",
    communication_choice: "",
    storage_choice: "",
    queue_choice: "",
    monitoring_choice: "",
    architecture_explanation: "",
    api_design: "",
    scaling_strategy: "",
    database_design: "",
    failure_handling: "",
    security_design: "",
    cost_optimization: "",
  });

  useEffect(() => {
    challengeService.getById(challengeId)
      .then(setChallenge)
      .catch(() => router.push("/challenges"))
      .finally(() => setLoading(false));
  }, [challengeId, router]);

  const updateField = (key: keyof InterviewForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const result = await interviewService.submit({
        challenge_id: challengeId,
        ...form,
      });
      router.push(`/feedback/${result.id}`);
    } catch (err) {
      console.error(err);
      alert("Evaluation failed. Please review your fields and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto animate-pulse">
        <div className="skeleton h-10 w-48 rounded-xl" />
        <div className="skeleton h-20 w-full rounded-2xl" />
        <div className="skeleton h-96 w-full rounded-3xl" />
      </div>
    );
  }

  if (!challenge) return null;

  const choiceIcons: Record<ChoiceKey, LucideIcon> = {
    database: Database,
    cache: Cpu,
    auth: Shield,
    architecture: Server,
    communication: Radio,
    storage: HardDrive,
    queue: Globe,
    monitoring: BarChart3,
  };

  const steps = ["Overview", "Architecture Choices", "Explanations"];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto space-y-8 font-sans pb-16"
    >
      {/* Header back button */}
      <button
        onClick={() => router.push("/challenges")}
        className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-xs font-bold uppercase tracking-wider"
      >
        <ArrowLeft className="w-4 h-4 text-cyan-400" /> Back to Challenges
      </button>

      {/* Progress Steps Map */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl border border-white/5 bg-white/5">
        <div className="flex flex-wrap items-center gap-3">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <button
                onClick={() => setStep(i)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border ${
                  step === i
                    ? "bg-indigo-500/10 border-indigo-500/40 text-cyan-400"
                    : step > i
                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                    : "bg-white/5 border-transparent text-slate-500"
                }`}
              >
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                  step === i ? "bg-cyan-400 text-black" : step > i ? "bg-emerald-500 text-white" : "bg-white/10"
                }`}>
                  {step > i ? "✓" : i + 1}
                </span>
                <span>{s}</span>
              </button>
              {i < steps.length - 1 && <ChevronRight className="w-4 h-4 text-slate-700 hidden sm:inline" />}
            </div>
          ))}
        </div>
        <div className="text-right">
          <span className="text-[10px] text-slate-500 font-extrabold uppercase">Difficulty Milestone</span>
          <p className="text-sm font-black text-cyan-400 capitalize">{challenge.difficulty}</p>
        </div>
      </div>

      {/* Wizard Step Content panels */}
      <AnimatePresence mode="wait">
        
        {/* Step 0: Overview page */}
        {step === 0 && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            <div className="glass-card-static p-6 md:p-8 border border-white/5 space-y-6">
              <div className="flex items-start justify-between gap-4 border-b border-white/5 pb-4">
                <div>
                  <span className="text-[10px] font-black uppercase text-cyan-400 bg-cyan-400/10 px-2 py-0.5 rounded">
                    Design Scenario
                  </span>
                  <h1 className="text-2xl md:text-3xl font-black text-white mt-2">{challenge.title}</h1>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border ${getDifficultyColor(challenge.difficulty)}`}>
                  {challenge.difficulty}
                </span>
              </div>

              <div className="space-y-6 text-sm text-slate-300 leading-relaxed">
                <div>
                  <h3 className="font-extrabold text-white text-base mb-2">Scenario Details</h3>
                  <p>{challenge.description}</p>
                </div>

                {challenge.requirements && (
                  <div>
                    <h3 className="font-extrabold text-white text-base mb-2">Core Requirements</h3>
                    <p className="p-3 bg-white/5 border border-white/5 rounded-xl text-slate-400 text-xs leading-relaxed">
                      {challenge.requirements}
                    </p>
                  </div>
                )}

                {challenge.functional_requirements && (
                  <div>
                    <h3 className="font-extrabold text-white text-base mb-2">Functional Pipeline</h3>
                    <pre className="text-xs text-slate-400 font-mono bg-black/60 p-4 rounded-xl border border-white/5 whitespace-pre-wrap">
                      {challenge.functional_requirements}
                    </pre>
                  </div>
                )}

                {challenge.non_functional_requirements && (
                  <div>
                    <h3 className="font-extrabold text-white text-base mb-2">Non-Functional Goals</h3>
                    <pre className="text-xs text-slate-400 font-mono bg-black/60 p-4 rounded-xl border border-white/5 whitespace-pre-wrap">
                      {challenge.non_functional_requirements}
                    </pre>
                  </div>
                )}

                {challenge.expected_scale && (
                  <div className="p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-xl flex items-start gap-3">
                    <Sparkles className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-xs text-white">Expected Scale Metrics</h4>
                      <p className="text-xs text-slate-400 mt-1">{challenge.expected_scale}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={() => setStep(1)}
              className="btn-gradient text-sm !py-3 !px-6 rounded-xl font-bold"
            >
              Start Architecting <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {/* Step 1: Selection Cards */}
        {step === 1 && (
          <motion.div
            key="choices"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            <div className="glass-card-static p-6 md:p-8 border border-white/5 space-y-8 bg-[#0b0f24]/30">
              <div className="border-b border-white/5 pb-4">
                <h2 className="text-xl font-black text-white">Configure Components Layout</h2>
                <p className="text-xs text-slate-400 mt-1">Select appropriate stacks for your microservice blueprint.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {(Object.entries(CHOICES) as [ChoiceKey, string[]][]).map(([key, options]) => {
                  const Icon = choiceIcons[key];
                  const formKey = `${key}_choice` as ChoiceFieldKey;
                  return (
                    <div key={key} className="space-y-3">
                      <label className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                        <Icon className="w-4.5 h-4.5 text-cyan-400" />
                        <span>{key} Choice</span>
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {options.map((option) => {
                          const isActive = form[formKey] === option;
                          return (
                            <button
                              key={option}
                              onClick={() => updateField(formKey, option)}
                              className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                                isActive
                                  ? "border-cyan-400 bg-indigo-500/10 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.15)]"
                                  : "border-white/5 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                              }`}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(0)}
                className="btn-outline text-xs !py-3 rounded-xl font-bold"
              >
                Overview
              </button>
              <button
                onClick={() => setStep(2)}
                className="btn-gradient text-xs !py-3 rounded-xl font-bold"
              >
                Proceed to Explanations <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* Step 2: Explanation Area */}
        {step === 2 && (
          <motion.div
            key="explanations"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            <div className="glass-card-static p-6 md:p-8 border border-white/5 bg-[#0b0f24]/30 space-y-8">
              <div className="border-b border-white/5 pb-4">
                <h2 className="text-xl font-black text-white font-sans">Submit Architecture Briefing</h2>
                <p className="text-xs text-slate-400 mt-1">Detail the structural justification for the AI evaluation process.</p>
              </div>

              <div className="space-y-6">
                {TEXT_FIELDS.map((field) => {
                  const val = form[field.key] || "";
                  return (
                    <div key={field.key} className="space-y-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                        {field.label}
                      </label>
                      <textarea
                        value={val}
                        onChange={(e) => updateField(field.key, e.target.value)}
                        placeholder={field.placeholder}
                        rows={4}
                        className="input-field resize-y min-h-[100px] text-sm leading-relaxed"
                      />
                      <div className="flex justify-between text-[10px] text-slate-500 font-bold uppercase">
                        <span>Optimal count: 100+ chars</span>
                        <span>{val.length} chars</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="btn-outline text-xs !py-3 rounded-xl font-bold"
              >
                Back Stacks
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="btn-gradient text-xs !py-3 rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                    Evaluating with AI Mentor...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Submit AI Review
                    <Send className="w-3.5 h-3.5" />
                  </span>
                )}
              </button>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </motion.div>
  );
}

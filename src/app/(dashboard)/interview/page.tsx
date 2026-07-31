"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Brain, Code2, Database, Globe, Server, Settings, Shield,
  Target, Timer, Zap, ChevronRight, Cpu, BarChart3, Star,
} from "lucide-react";
import { staggerContainer, fadeUp } from "@/animations/variants";
import { Badge } from "@/components/ui";
import { cn } from "@/lib/utils";

const INTERVIEW_TYPES = [
  {
    id: "system-design",
    title: "System Design",
    description: "Design scalable distributed systems. Cover capacity planning, data modeling, and trade-offs.",
    icon: Globe,
    gradient: "from-blue-500 to-cyan-500",
    badge: "Popular",
    difficulty: "Hard",
    duration: "45-60 min",
    topics: ["Scalability", "Databases", "Caching", "Load Balancing"],
  },
  {
    id: "dsa",
    title: "DSA & Algorithms",
    description: "Solve data structure and algorithm problems with AI feedback on time/space complexity.",
    icon: Code2,
    gradient: "from-purple-500 to-indigo-500",
    badge: "Core",
    difficulty: "Medium",
    duration: "30-45 min",
    topics: ["Arrays", "Trees", "Dynamic Programming", "Graphs"],
  },
  {
    id: "behavioral",
    title: "Behavioral",
    description: "STAR-format questions on leadership, conflict resolution, and impact.",
    icon: Brain,
    gradient: "from-emerald-500 to-teal-500",
    badge: "Essential",
    difficulty: "Easy",
    duration: "30 min",
    topics: ["Leadership", "Teamwork", "Conflict", "Growth"],
  },
  {
    id: "frontend",
    title: "Frontend",
    description: "JavaScript, React patterns, performance optimization, and browser APIs.",
    icon: Globe,
    gradient: "from-amber-500 to-orange-500",
    badge: null,
    difficulty: "Medium",
    duration: "30-45 min",
    topics: ["React", "TypeScript", "Performance", "CSS"],
  },
  {
    id: "backend",
    title: "Backend",
    description: "API design, microservices, authentication, and server-side architecture.",
    icon: Server,
    gradient: "from-rose-500 to-pink-500",
    badge: null,
    difficulty: "Hard",
    duration: "45 min",
    topics: ["APIs", "Auth", "Queues", "Microservices"],
  },
  {
    id: "database",
    title: "Database Design",
    description: "Schema design, query optimization, indexing strategies, and SQL/NoSQL trade-offs.",
    icon: Database,
    gradient: "from-cyan-500 to-blue-500",
    badge: null,
    difficulty: "Medium",
    duration: "30-40 min",
    topics: ["SQL", "NoSQL", "Indexing", "Normalization"],
  },
  {
    id: "ml",
    title: "Machine Learning",
    description: "ML system design, feature engineering, model evaluation, and deployment.",
    icon: Cpu,
    gradient: "from-violet-500 to-purple-500",
    badge: "New",
    difficulty: "Hard",
    duration: "45-60 min",
    topics: ["ML Design", "Feature Eng", "Deployment", "Metrics"],
  },
  {
    id: "devops",
    title: "DevOps & Cloud",
    description: "CI/CD pipelines, containerization, Kubernetes, and cloud architecture.",
    icon: Settings,
    gradient: "from-slate-500 to-zinc-500",
    badge: null,
    difficulty: "Hard",
    duration: "45 min",
    topics: ["Docker", "K8s", "CI/CD", "Monitoring"],
  },
];

const STATS = [
  { label: "Interviews Completed", value: "0", icon: Target },
  { label: "Average Score",        value: "–",  icon: Star },
  { label: "Hours Practiced",      value: "0",  icon: Timer },
  { label: "Topics Covered",       value: "0",  icon: BarChart3 },
];

const difficultyVariant: Record<string, string> = {
  Easy:   "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
  Medium: "border-amber-500/20 bg-amber-500/10 text-amber-300",
  Hard:   "border-rose-500/20 bg-rose-500/10 text-rose-300",
};

export default function InterviewPage() {
  const [filter, setFilter] = useState<"all" | "easy" | "medium" | "hard">("all");

  const filtered = INTERVIEW_TYPES.filter((t) =>
    filter === "all" || t.difficulty.toLowerCase() === filter
  );

  return (
    <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="space-y-8 pb-12">

      {/* Header */}
      <motion.div variants={fadeUp} className="space-y-1">
        <p className="text-xs font-black uppercase tracking-widest text-cyan-400">AI-Powered</p>
        <h1 className="text-3xl font-black text-white">Interview Practice</h1>
        <p className="text-sm text-slate-400 max-w-xl">
          Practice with an AI interviewer that gives real-time feedback, scoring, and personalized hints.
        </p>
      </motion.div>

      {/* Stats */}
      <motion.div variants={fadeUp} className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {STATS.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15">
              <Icon className="h-4 w-4 text-indigo-300" />
            </div>
            <div>
              <p className="text-xl font-black text-white">{value}</p>
              <p className="text-[10px] text-slate-500">{label}</p>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Filter */}
      <motion.div variants={fadeUp} className="flex items-center gap-2">
        {(["all", "easy", "medium", "hard"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "rounded-xl px-4 py-2 text-xs font-bold capitalize transition-all",
              filter === f
                ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                : "border border-white/[0.07] text-slate-400 hover:text-white hover:bg-white/[0.05]"
            )}
          >
            {f === "all" ? "All Types" : f}
          </button>
        ))}
      </motion.div>

      {/* Interview Type Cards */}
      <motion.div variants={staggerContainer} className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {filtered.map((type) => {
          const Icon = type.icon;
          return (
            <motion.div
              key={type.id}
              variants={fadeUp}
              whileHover={{ y: -4, scale: 1.01 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.03] p-5 transition-all hover:border-white/[0.12]"
            >
              {type.badge && (
                <span className="absolute right-4 top-4 rounded-full bg-indigo-500/20 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-indigo-300 border border-indigo-500/20">
                  {type.badge}
                </span>
              )}

              <div className={cn(
                "mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br",
                type.gradient,
                "shadow-lg"
              )}>
                <Icon className="h-6 w-6 text-white" />
              </div>

              <h3 className="mb-1.5 text-base font-black text-white">{type.title}</h3>
              <p className="mb-4 flex-1 text-xs leading-relaxed text-slate-400">{type.description}</p>

              <div className="mb-4 flex flex-wrap gap-1.5">
                {type.topics.map((topic) => (
                  <span key={topic} className="rounded-md border border-white/[0.07] bg-white/[0.04] px-2 py-0.5 text-[10px] font-semibold text-slate-400">
                    {topic}
                  </span>
                ))}
              </div>

              <div className="mb-4 flex items-center gap-3 text-[10px]">
                <span className={cn("rounded-md border px-2 py-0.5 font-bold", difficultyVariant[type.difficulty])}>
                  {type.difficulty}
                </span>
                <span className="flex items-center gap-1 text-slate-500">
                  <Timer className="h-3 w-3" /> {type.duration}
                </span>
              </div>

              <Link
                href={`/interview/${type.id}`}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r py-2.5 text-sm font-bold text-white transition-all",
                  type.gradient,
                  "opacity-80 hover:opacity-100 shadow-lg hover:shadow-xl"
                )}
              >
                Start Interview
                <ChevronRight className="h-4 w-4" />
              </Link>
            </motion.div>
          );
        })}
      </motion.div>
    </motion.div>
  );
}

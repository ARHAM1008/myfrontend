"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import dynamic from "next/dynamic";
import {
  Brain, Zap, Target, BarChart3, Award, MessageSquare,
  ArrowRight, ChevronDown, Star, Code2, Server, Database, Shield, Cpu, Globe, Rocket, Sparkles
} from "lucide-react";
import { Button, Badge } from "@/components/ui";
import { fadeUp, staggerContainer, scaleIn, cardHover } from "@/animations/variants";

// Dynamically import ThreeJS HeroScene to prevent SSR issues in Next.js
const HeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[450px] lg:h-[600px] flex items-center justify-center">
      <div className="relative w-32 h-32 flex items-center justify-center">
        <div className="absolute w-full h-full border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
        <Brain className="w-12 h-12 text-indigo-400 animate-pulse" />
      </div>
    </div>
  ),
});

// ─── Features ────────────────────────────────────────────────
const FEATURES = [
  {
    icon: Brain,
    title: "AI Mental Model",
    desc: "Our AI evaluates your architecture like a Staff Engineer, measuring database, cache, queues, availability and security trade-offs.",
    color: "from-indigo-500 to-purple-500",
    shadow: "shadow-indigo-500/10"
  },
  {
    icon: Zap,
    title: "Gamified Streaks",
    desc: "Earn XP, complete daily missions, maintain weekly streaks, and unlock rare visual badges that display on your profile dashboard.",
    color: "from-amber-500 to-orange-500",
    shadow: "shadow-orange-500/10"
  },
  {
    icon: Target,
    title: "9 Scoring Vectors",
    desc: "Get numeric feedback breakdown in architecture, databases, consistency, latency, scalability, security, cost, monitoring, and API design.",
    color: "from-cyan-500 to-blue-500",
    shadow: "shadow-cyan-500/10"
  },
  {
    icon: MessageSquare,
    title: "Interactive AI Mentoring",
    desc: "Chat directly with the AI about your architecture submission. Get hints, scale considerations, and custom follow-up recommendations.",
    color: "from-purple-500 to-pink-500",
    shadow: "shadow-pink-500/10"
  },
  {
    icon: Cpu,
    title: "Monaco Coding IDE",
    desc: "Open the sandbox coding playground. Write solutions, run terminal tasks, navigate sample folders, and receive direct refactoring advice.",
    color: "from-emerald-500 to-teal-500",
    shadow: "shadow-emerald-500/10"
  },
  {
    icon: BarChart3,
    title: "Rich Analytics Trend",
    desc: "Track your architectural performance index, weekly active logs, category strength breakdown charts, and leaderboard positions.",
    color: "from-blue-500 to-indigo-500",
    shadow: "shadow-blue-500/10"
  }
];

// ─── FAQ ─────────────────────────────────────────────────────
const FAQS = [
  { q: "How does the AI Mentor score my system designs?", a: "When you submit choice parameters (like DB choice, caching, replication strategy) along with explanation blocks, our backend AI matches it against industry design patterns and scores you across 9 technical domains, highlighting concrete strengths and weaknesses." },
  { q: "Is the Monaco playground code compiler sandbox simulated?", a: "Yes. The Monaco Code Playground features a client-side reactive IDE. It mimics folder navigation, features an interactive terminal runner, lists AI suggestions, and calculates code statistics as you draft and compile your scripts locally." },
  { q: "Are the gamification XP, levels, and streaks stored?", a: "Yes. The experience points, level milestones, challenge progression state, achievement badges, and streak flame elements are persisted directly client-side in localStorage, providing real-time visual progress." },
  { q: "Can I use Code Mentor to prepare for MAANG design interviews?", a: "Absolutely. Challenges cover real-world microservices, real-time message brokers, high-availability caching tiers, security models, and cost constraints that match top tech company interview formats." }
];

// ─── Stats ───────────────────────────────────────────────────
const STATS = [
  { value: "9+", label: "Design Metrics" },
  { value: "20K+", label: "XP Daily Cap" },
  { value: "100%", label: "AI Automated Feedback" },
];

export default function LandingPage() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-[#050816] text-white selection:bg-indigo-500/30 selection:text-white relative">
      {/* Navbar */}
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="fixed top-0 left-0 right-0 z-50 px-6 py-4"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between glass-card-static px-6 py-3 border border-white/5 bg-[#050816]/75 backdrop-blur-xl">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Code2 className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-black text-white tracking-wider">
              CODE<span className="text-cyan-400">MENTOR</span>
            </span>
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-semibold text-slate-400 hover:text-cyan-400 transition-all">Features</a>
            <a href="#how-it-works" className="text-sm font-semibold text-slate-400 hover:text-cyan-400 transition-all">How It Works</a>
            <a href="#badges" className="text-sm font-semibold text-slate-400 hover:text-cyan-400 transition-all">Gamification</a>
            <a href="#faq" className="text-sm font-semibold text-slate-400 hover:text-cyan-400 transition-all">FAQ</a>
          </div>
          <div className="flex items-center gap-3">
            <Button as="a" href="/login" variant="outline" size="sm">Log In</Button>
            <Button as="a" href="/register" variant="gradient" size="sm">Get Started</Button>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-24 px-6 md:px-12 lg:px-16 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: "2s" }} />

        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          <div className="lg:col-span-7 text-left space-y-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <Badge variant="gradient" size="md">
                <Zap className="w-4 h-4 text-cyan-400" />
                Futuristic AI Coding Academy & Sandbox
              </Badge>
            </motion.div>

            <motion.h1
              initial="hidden"
              animate="visible"
              variants={staggerContainer}
              className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight leading-none"
            >
              <motion.span variants={fadeUp} className="block">Master</motion.span>
              <motion.span variants={fadeUp} className="block text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-500 to-cyan-400">
                System Design
              </motion.span>
              <motion.span variants={fadeUp} className="block">& Scalable Coding</motion.span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-lg md:text-xl text-slate-400 max-w-2xl leading-relaxed"
            >
              Level up your developer status. Learn to design large-scale backends, practice system trade-offs with an AI staff mentor, and experiment inside our Monaco code simulator. Complete with achievements, streak milestones, and live visual dashboards.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4 pt-4"
            >
              <Button as="a" href="/register" variant="gradient" size="xl" iconRight={<ArrowRight className="w-5 h-5" />}>
                Start Coding Academy
              </Button>
              <Button as="a" href="#features" variant="outline" size="xl">
                Explore Simulator
              </Button>
            </motion.div>

            {/* Quick metrics */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="grid grid-cols-3 gap-6 pt-10 border-t border-white/5 max-w-lg"
            >
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <p className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
                    {stat.value}
                  </p>
                  <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mt-1">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right Column: ThreeJS Hero Scene */}
          <div className="lg:col-span-5 w-full h-[450px] lg:h-[600px] relative select-none">
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 via-transparent to-cyan-500/15 rounded-3xl blur-[40px] pointer-events-none" />
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, type: "spring" }}
              className="w-full h-full"
            >
              <HeroScene />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Grid Section */}
      <section id="features" className="py-24 px-6 md:px-12 relative border-t border-white/5 bg-[#050816]/30">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="max-w-7xl mx-auto text-center space-y-4 mb-16"
        >
          <motion.span variants={fadeUp} className="text-xs font-bold uppercase tracking-widest text-cyan-400">Features Checklist</motion.span>
          <motion.h3 variants={fadeUp} className="text-4xl md:text-5xl font-black">Futuristic Academy Features</motion.h3>
          <motion.p variants={fadeUp} className="text-slate-400 max-w-2xl mx-auto">
            Everything you need to review cloud patterns, practice database replication models, and test code structures inside a premium dashboard.
          </motion.p>
        </motion.div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {FEATURES.map((feat, idx) => (
            <motion.div
              key={feat.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
              variants={cardHover}
              whileHover="hover"
              className="glass-card p-8 hover:border-indigo-500/30 group hover:shadow-indigo-500/5 flex flex-col justify-between"
            >
              <div>
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${feat.color} flex items-center justify-center mb-6 shadow-lg ${feat.shadow}`}>
                  <feat.icon className="w-6 h-6 text-white" />
                </div>
                <h4 className="text-xl font-bold mb-3 group-hover:text-cyan-400 transition-colors">{feat.title}</h4>
                <p className="text-sm text-slate-400 leading-relaxed mb-6">{feat.desc}</p>
              </div>
              <div className="flex items-center gap-1 text-xs font-bold text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity">
                Activate Module <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Gamification Achievements Showcase */}
      <section id="badges" className="py-24 px-6 md:px-12 relative overflow-hidden bg-gradient-to-b from-transparent to-[#0a0d1a]/50">
        <div className="absolute top-1/2 left-1/3 w-80 h-80 bg-cyan-500/5 rounded-full blur-[100px]" />
        
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="lg:col-span-5 space-y-6"
          >
            <motion.span variants={fadeUp} className="text-xs font-bold uppercase tracking-widest text-indigo-400">Earn Badges</motion.span>
            <motion.h3 variants={fadeUp} className="text-4xl md:text-5xl font-black">Duolingo-Style Gamified Milestones</motion.h3>
            <motion.p variants={fadeUp} className="text-slate-400 leading-relaxed">
              Unlock unique virtual badges and medals as you build architectural competence. Gain levels, accumulate XP for every system parameter correctly evaluated, and climb the public leaderboard.
            </motion.p>
            <div className="space-y-4">
              <motion.div variants={fadeUp} className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/5">
                <span className="text-2xl">🔥</span>
                <div>
                  <h5 className="font-bold text-white">Daily Streak Engine</h5>
                  <p className="text-xs text-slate-400">Consistency bonus awards double XP points for 3+ consecutive days.</p>
                </div>
              </motion.div>
              <motion.div variants={fadeUp} className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/5">
                <span className="text-2xl">🏆</span>
                <div>
                  <h5 className="font-bold text-white">Rank Rungs</h5>
                  <p className="text-xs text-slate-400">Scale from Bronze Cadet up to Grandmaster System Architect.</p>
                </div>
              </motion.div>
            </div>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-4"
          >
            {[
              { label: "Beginner", icon: "🥉", sub: "1 Challenge", border: "border-amber-900/40 bg-amber-900/10 text-amber-500" },
              { label: "Intermediate", icon: "🥈", sub: "Level 5", border: "border-slate-400/20 bg-slate-400/5 text-slate-300" },
              { label: "Expert", icon: "🥇", sub: "Level 10", border: "border-yellow-500/20 bg-yellow-500/5 text-yellow-400" },
              { label: "Algorithm Master", icon: "🏆", sub: "10 Reviews", border: "border-cyan-500/30 bg-cyan-500/10 text-cyan-400" },
              { label: "7 Day Streak", icon: "🔥", sub: "7 Days Active", border: "border-red-500/20 bg-red-500/5 text-red-400" },
              { label: "Clean Code", icon: "💎", sub: "90% Cost Rank", border: "border-indigo-500/30 bg-indigo-500/10 text-indigo-400" }
            ].map((medal, idx) => (
              <motion.div
                key={medal.label}
                variants={fadeUp}
                whileHover={{ scale: 1.05, y: -4 }}
                className={`p-6 rounded-2xl border text-center flex flex-col items-center justify-center space-y-3 glass-card-static ${medal.border}`}
              >
                <span className="text-4xl filter drop-shadow-md">{medal.icon}</span>
                <div>
                  <h6 className="font-bold text-sm text-white">{medal.label}</h6>
                  <p className="text-[10px] text-slate-400 font-semibold tracking-wide uppercase mt-0.5">{medal.sub}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-24 px-6 md:px-12 relative max-w-4xl mx-auto border-t border-white/5">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="text-center space-y-4 mb-12"
        >
          <motion.span variants={fadeUp} className="text-xs font-bold uppercase tracking-widest text-cyan-400">Any Questions?</motion.span>
          <motion.h3 variants={fadeUp} className="text-4xl font-black">Frequently Answered Queries</motion.h3>
        </motion.div>

        <div className="space-y-4">
          {FAQS.map((faq, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
              className="glass-card-static border border-white/5 rounded-2xl overflow-hidden transition-all duration-300"
            >
              <button
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full flex items-center justify-between p-6 text-left hover:bg-white/[0.02] transition-colors"
              >
                <span className="font-bold text-white text-base md:text-lg">{faq.q}</span>
                <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${activeFaq === idx ? "rotate-180" : ""}`} />
              </button>
              {activeFaq === idx && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-6 pb-6 text-sm md:text-base text-slate-400 leading-relaxed border-t border-white/5 pt-4 bg-[#0a0d1a]/20"
                >
                  {faq.a}
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 md:px-12 relative">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center space-y-6"
        >
          <div className="relative rounded-3xl border border-white/10 bg-gradient-to-br from-indigo-500/10 to-cyan-500/10 p-12 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-cyan-500/5 animate-pulse" />
            <div className="relative space-y-6">
              <Sparkles className="w-12 h-12 text-cyan-400 mx-auto" />
              <h3 className="text-3xl md:text-4xl font-black">Ready to Level Up?</h3>
              <p className="text-slate-400 max-w-xl mx-auto">
                Join thousands of developers mastering system design with AI-powered feedback and gamified learning.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button as="a" href="/register" variant="gradient" size="xl" iconRight={<ArrowRight className="w-5 h-5" />}>
                  Get Started Free
                </Button>
                <Button as="a" href="/login" variant="outline" size="xl">
                  Sign In
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5 px-6 md:px-12 text-center text-slate-500 text-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center">
              <Code2 className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white tracking-wide text-sm">CODE<span className="text-cyan-400">MENTOR</span></span>
          </div>
          <p>© 2026 CodeMentor Academy. All design simulators preserved under sandbox rules.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">API Docs</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
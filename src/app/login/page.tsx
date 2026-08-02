"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2, Code2, Globe, Lock, Mail, Sparkles } from "lucide-react";
import { GithubIcon } from "@/components/GithubIcon";
import { Button, Input } from "@/components/ui";
import { authService } from "@/services/authService";
import { useToast } from "@/contexts/ToastContext";
import { slideUp, staggerItem, staggerContainer } from "@/animations/variants";

const schema = z.object({
  email:      z.string().min(1,"Email is required").email("Invalid email address"),
  password:   z.string().min(1,"Password is required").min(6,"At least 6 characters"),
  rememberMe: z.boolean().default(false),
});
type Form = z.infer<typeof schema>;

// ─── Floating coding icons on the left panel ─────────────────
const FLOAT_ICONS = [
  { label: "{ }", x: "12%",  y: "18%", delay: 0    },
  { label: "</>", x: "78%",  y: "22%", delay: 0.4  },
  { label: "()=>",x: "22%",  y: "68%", delay: 0.8  },
  { label: "SQL", x: "70%",  y: "70%", delay: 1.2  },
  { label: "API", x: "48%",  y: "12%", delay: 0.6  },
  { label: "git", x: "55%",  y: "80%", delay: 1.0  },
];

function FloatingIcon({ label, x, y, delay }: { label:string; x:string; y:string; delay:number }) {
  return (
    <motion.div
      className="absolute rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-xs font-bold text-slate-400 backdrop-blur-sm"
      style={{ left: x, top: y }}
      animate={{ y: [0, -10, 0] }}
      transition={{ duration: 3.5 + delay, repeat: Infinity, ease: "easeInOut", delay }}
    >
      {label}
    </motion.div>
  );
}

// ─── Neural network SVG ───────────────────────────────────────
function NeuralNet() {
  const nodes = [
    {cx:80,  cy:120}, {cx:80,  cy:200}, {cx:80,  cy:280},
    {cx:200, cy:100}, {cx:200, cy:180}, {cx:200, cy:260}, {cx:200, cy:340},
    {cx:320, cy:140}, {cx:320, cy:220}, {cx:320, cy:300},
  ];
  const edges = [[0,3],[0,4],[1,3],[1,4],[1,5],[2,4],[2,5],[2,6],[3,7],[3,8],[4,7],[4,8],[4,9],[5,8],[5,9],[6,9]];
  return (
    <svg className="absolute inset-0 h-full w-full opacity-25" viewBox="0 0 400 440" fill="none">
      {edges.map(([a,b],i) => (
        <motion.line key={i} x1={nodes[a].cx} y1={nodes[a].cy} x2={nodes[b].cx} y2={nodes[b].cy}
          stroke="url(#nn)" strokeWidth="1"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: [.1,.4,.1] }}
          transition={{ duration: 2.5, delay: i*0.15, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      {nodes.map((n,i) => (
        <motion.circle key={i} cx={n.cx} cy={n.cy} r="4" fill="#3b82f6"
          animate={{ r: [3,5,3], opacity: [.4,1,.4] }}
          transition={{ duration: 2, delay: i*0.2, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      <defs>
        <linearGradient id="nn" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const { success, error: showError } = useToast();
  const [apiError, setApiError]       = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<Form>({
    resolver: zodResolver(schema), mode: "onChange",
    defaultValues: { email: "", password: "", rememberMe: false },
  });

  const emailValue    = watch("email") ?? "";
  const passwordValue = watch("password") ?? "";

  const pwdStrength = useMemo(() => {
    const p = passwordValue;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 6)  s += 25;
    if (p.length >= 10) s += 25;
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s += 25;
    if (/[0-9]/.test(p) || /[^A-Za-z0-9]/.test(p)) s += 25;
    return s;
  }, [passwordValue]);

  const pwdColor = pwdStrength <= 25 ? "#ef4444" : pwdStrength <= 50 ? "#f59e0b" : pwdStrength <= 75 ? "#3b82f6" : "#10b981";
  const pwdLabel = pwdStrength <= 25 ? "Weak" : pwdStrength <= 50 ? "Fair" : pwdStrength <= 75 ? "Good" : "Strong";

  const onSubmit = async (data: Form) => {
    setApiError("");
    try {
      await authService.login(data.email, data.password);
      setShowSuccess(true);
      success("Welcome back!", "Redirecting to your dashboard…");
      try {
        const { default: confetti } = await import("canvas-confetti");
        confetti({ particleCount: 90, spread: 60, origin: { y: 0.7 }, colors: ["#3b82f6","#06b6d4","#8b5cf6"] });
      } catch {}
      setTimeout(() => router.push("/dashboard"), 900);
    } catch (err: any) {
      const msg = err.response?.data?.detail ?? "Invalid email or password.";
      setApiError(msg);
      showError("Login failed", msg);
    }
  };

  return (
    <div className="relative min-h-screen flex overflow-hidden bg-[#050816] text-white font-sans">
      {/* Background layers */}
      <div className="aurora-bg" aria-hidden />
      <div className="animated-grid" aria-hidden />
      <div className="noise-overlay"  aria-hidden />

      {/* ── Left panel ─────────────────────────────────────────── */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden border-r border-white/[0.06] items-center justify-center">
        <NeuralNet />
        {FLOAT_ICONS.map(fi => <FloatingIcon key={fi.label} {...fi} />)}

        <motion.div
          initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: .8 }}
          className="relative z-10 text-center px-12 space-y-6 max-w-lg"
        >
          <motion.div
            animate={{ y: [0,-8,0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 to-cyan-400 shadow-2xl shadow-indigo-500/30"
          >
            <Code2 className="h-10 w-10 text-white" />
          </motion.div>

          <h2 className="text-4xl font-black tracking-tight">
            Design.{" "}Scale.{" "}
            <span className="gradient-text-cyber">Master.</span>
          </h2>
          <p className="text-slate-400 text-base leading-relaxed max-w-sm mx-auto">
            The premier AI system design simulator — real-time feedback, Groq-powered mentoring, and gamified progress.
          </p>
          <div className="flex justify-center gap-4 text-[11px] font-bold text-slate-600 uppercase tracking-widest">
            <span>XP Ranks</span><span>·</span><span>Streaks</span><span>·</span><span>AI Chat</span>
          </div>
        </motion.div>
      </div>

      {/* ── Right panel ────────────────────────────────────────── */}
      <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8 relative z-10">
        <motion.div variants={slideUp} initial="hidden" animate="visible" className="w-full max-w-[440px]">

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400">
              <Code2 className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-black tracking-wider">CODE<span className="text-cyan-400">MENTOR</span></span>
          </div>

          <div className="glass-static rounded-3xl p-7 sm:p-9 border border-white/[0.07] shadow-2xl">
            <div className="mb-7 space-y-1.5">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-4 w-4 text-cyan-400" />
                <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">AI Platform</span>
              </div>
              <h1 className="text-3xl font-black text-white">Welcome back</h1>
              <p className="text-sm text-slate-400">Sign in to your coding workspace</p>
            </div>

            <AnimatePresence mode="wait">
              {showSuccess ? (
                <motion.div key="ok" initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center py-12 gap-4">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                    transition={{ type:"spring", stiffness:200, damping:14 }}
                    className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20">
                    <CheckCircle2 className="h-8 w-8 text-emerald-400" />
                  </motion.div>
                  <p className="text-lg font-black text-white">Login successful!</p>
                  <p className="text-sm text-slate-400">Redirecting to dashboard…</p>
                </motion.div>
              ) : (
                <motion.div key="form" initial={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {apiError && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                      className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-500/20 bg-red-500/10 p-3.5 text-xs text-red-400"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{apiError}</span>
                    </motion.div>
                  )}

                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
                    <Input id="email" type="email" label="Email address" placeholder="you@example.com"
                      icon={<Mail className="w-4 h-4" />} error={errors.email?.message}
                      success={!errors.email && emailValue.length > 0}
                      {...register("email")} />

                    <div>
                      <Input id="password" type="password" label="Password" placeholder="Your password"
                        icon={<Lock className="w-4 h-4" />} error={errors.password?.message}
                        {...register("password")} />
                      {passwordValue.length > 0 && (
                        <div className="mt-2 flex items-center gap-2">
                          <div className="flex-1 h-1 rounded-full bg-white/[0.06] overflow-hidden">
                            <motion.div className="h-full rounded-full" style={{ backgroundColor: pwdColor }}
                              initial={{ width: 0 }} animate={{ width: `${pwdStrength}%` }} transition={{ duration: .3 }} />
                          </div>
                          <span className="text-[10px] font-semibold w-10 text-right" style={{ color: pwdColor }}>{pwdLabel}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <label className="flex items-center gap-2 cursor-pointer group select-none">
                        <input type="checkbox" className="accent-cyan-500 cursor-pointer" {...register("rememberMe")} />
                        <span className="group-hover:text-slate-300 transition-colors">Remember me</span>
                      </label>
                      <Link href="/forgot-password" className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors hover:underline">
                        Forgot password?
                      </Link>
                    </div>

                    <Button type="submit" variant="gradient" size="lg" fullWidth magnetic
                      loading={isSubmitting} iconRight={!isSubmitting ? <ArrowRight className="w-4 h-4" /> : undefined}
                      data-cursor="Sign In"
                    >
                      {isSubmitting ? "Signing in…" : "Enter Dashboard"}
                    </Button>
                  </form>

                  {/* Social logins */}
                  <div className="mt-7 pt-6 border-t border-white/[0.06] space-y-4">
                    <p className="text-center text-[11px] font-bold uppercase tracking-widest text-slate-600">Or continue with</p>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label:"Google", icon:<Globe className="w-4 h-4 text-red-400" /> },
                        { label:"GitHub", icon:<GithubIcon className="w-4 h-4 text-white" /> },
                      ].map(btn => (
                        <button key={btn.label} type="button" data-cursor={btn.label}
                          className="flex h-11 items-center justify-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.04] text-sm font-semibold text-slate-300 transition-all hover:bg-white/[0.09] hover:border-white/[0.14] hover:text-white">
                          {btn.icon}<span>{btn.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <p className="mt-7 text-center text-sm text-slate-400">
                    New to CodeMentor?{" "}
                    <Link href="/register" className="font-bold text-cyan-400 hover:text-cyan-300 transition-colors">Create account</Link>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

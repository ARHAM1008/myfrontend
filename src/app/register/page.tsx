"use client";

import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Mail, Lock, User, Code2, ArrowRight, Globe, AlertCircle, CheckCircle2,
} from "lucide-react";
import { GithubIcon } from "@/components/GithubIcon";
import { Input, Button } from "@/components/ui";
import { authService } from "@/services/authService";
import { fadeUp, slideUp } from "@/animations/variants";
import { useToast } from "@/contexts/ToastContext";

const registerSchema = z.object({
  name:            z.string().min(1,"Full name is required").min(2,"At least 2 characters").max(50),
  email:           z.string().min(1,"Email is required").email("Invalid email address"),
  password:        z.string().min(1,"Password is required").min(6,"At least 6 characters").max(100),
  confirmPassword: z.string().min(1,"Please confirm your password"),
  terms:           z.boolean().refine(v => v === true, { message: "You must accept the Terms of Service" }),
}).refine(d => d.password === d.confirmPassword, { message:"Passwords do not match", path:["confirmPassword"] });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { success, error: showError } = useToast();
  const [apiError, setApiError]       = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema), mode: "onChange",
    defaultValues: { name:"", email:"", password:"", confirmPassword:"", terms:false },
  });

  const passwordValue        = watch("password") ?? "";
  const confirmPasswordValue = watch("confirmPassword") ?? "";

  const passwordStrength = useMemo(() => {
    const p = passwordValue;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 6)  s += 25;
    if (p.length >= 10) s += 25;
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s += 25;
    if (/[0-9]/.test(p) || /[^A-Za-z0-9]/.test(p)) s += 25;
    return s;
  }, [passwordValue]);

  const passwordsMatch = useMemo(() => {
    if (!confirmPasswordValue) return null;
    return passwordValue === confirmPasswordValue;
  }, [passwordValue, confirmPasswordValue]);

  const pwdColor = passwordStrength <= 25 ? "#ef4444" : passwordStrength <= 50 ? "#f59e0b" : passwordStrength <= 75 ? "#3b82f6" : "#10b981";
  const pwdLabel = passwordStrength <= 25 ? "Weak" : passwordStrength <= 50 ? "Fair" : passwordStrength <= 75 ? "Good" : "Strong";

  const onSubmit = async (data: RegisterFormData) => {
    setApiError("");
    try {
      await authService.register(data.name, data.email, data.password);
      setShowSuccess(true);
      success("Account created!", "Welcome to CodeMentor. Let's get started.");
      try {
        const { default: confetti } = await import("canvas-confetti");
        confetti({ particleCount: 140, spread: 70, origin: { y: 0.65 }, colors: ["#3b82f6","#8b5cf6","#06b6d4","#10b981"] });
      } catch {}
      setTimeout(() => router.push("/dashboard"), 1000);
    } catch (err: any) {
      const msg = err.response?.data?.detail ?? "Registration failed. That email might already be in use.";
      setApiError(msg);
      showError("Registration failed", msg);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#050816] text-white overflow-hidden relative font-sans">
      {/* Background layers */}
      <div className="aurora-bg"     aria-hidden="true" />
      <div className="animated-grid" aria-hidden="true" />
      <div className="noise-overlay" aria-hidden="true" />

      {/* Left Panel */}
      <div className="hidden lg:flex flex-1 items-center justify-center relative overflow-hidden border-r border-white/[0.06] bg-[#070b1e]/50">
        <div className="absolute inset-0 bg-grid-pattern opacity-10" />
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div animate={{ rotate:-360, scale:[1,1.05,1] }} transition={{ duration:25, repeat:Infinity, ease:"linear" }}
            className="w-[420px] h-[420px] rounded-full border border-dashed border-purple-500/20 flex items-center justify-center">
            <motion.div animate={{ rotate:360 }} transition={{ duration:15, repeat:Infinity, ease:"linear" }}
              className="w-[280px] h-[280px] rounded-full border border-double border-cyan-500/10 flex items-center justify-center relative">
              {[{ label:"XP", color:"bg-indigo-500", pos:"-top-3 left-1/2", glow:"indigo" },
                { label:"LVL",color:"bg-emerald-500",pos:"-bottom-3 left-1/2",glow:"emerald" },
                { label:"DEV",color:"bg-purple-500", pos:"top-1/2 -right-3",  glow:"purple" }
              ].map(b => (
                <div key={b.label} className={`absolute ${b.pos} w-6 h-6 rounded-lg ${b.color} flex items-center justify-center text-[9px] font-black text-white shadow-lg`}>
                  {b.label}
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
        <motion.div initial={{ opacity:0, scale:.9 }} animate={{ opacity:1, scale:1 }} transition={{ duration:.8 }}
          className="relative z-10 text-center px-12 space-y-6">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center mx-auto shadow-2xl shadow-indigo-500/20">
            <Code2 className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-4xl font-black tracking-tight">
            Level Up Your{" "}
            <span className="gradient-text-cyber">Dev Ranks</span>
          </h2>
          <p className="text-slate-400 text-base max-w-md mx-auto leading-relaxed">
            Create your account to track challenges, log daily streaks, unlock achievements, and access AI-powered feedback.
          </p>
          <div className="flex justify-center gap-4 text-xs font-bold text-slate-600 uppercase tracking-widest pt-4">
            <span>9 Design Metrics</span><span>·</span><span>Interactive IDE</span><span>·</span><span>AI Chat</span>
          </div>
        </motion.div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8 relative z-10">
        <motion.div initial="hidden" animate="visible" variants={slideUp} className="w-full max-w-[440px]">
          <div className="glass-static p-7 sm:p-9 rounded-3xl border border-white/[0.07] shadow-2xl">
            <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center">
                <Code2 className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-black tracking-wider">CODE<span className="text-cyan-400">MENTOR</span></span>
            </div>

            <div className="space-y-1.5 mb-7">
              <h1 className="text-3xl font-black text-white">Create Account</h1>
              <p className="text-sm text-slate-400">Sign up and unlock your coding potential</p>
            </div>

            <AnimatePresence mode="wait">
              {showSuccess ? (
                <motion.div key="success" initial={{ opacity:0, scale:.9 }} animate={{ opacity:1, scale:1 }}
                  className="flex flex-col items-center py-12 gap-4">
                  <motion.div initial={{ scale:0 }} animate={{ scale:1 }}
                    transition={{ type:"spring", stiffness:200, damping:14 }}
                    className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                  </motion.div>
                  <p className="text-lg font-black text-white">Account Created!</p>
                  <p className="text-sm text-slate-400">Welcome to CodeMentor. Redirecting…</p>
                </motion.div>
              ) : (
                <motion.div key="form" initial={{ opacity:1 }} exit={{ opacity:0 }}>
                  {apiError && (
                    <motion.div variants={fadeUp} initial="hidden" animate="visible"
                      className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-start gap-2.5 mb-5">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{apiError}</span>
                    </motion.div>
                  )}

                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                    <Input id="name" type="text" label="Full Name" placeholder="John Doe"
                      icon={<User className="w-4 h-4" />} error={errors.name?.message}
                      success={!errors.name && watch("name").length > 0}
                      {...register("name")} />

                    <Input id="email" type="email" label="Email Address" placeholder="you@example.com"
                      icon={<Mail className="w-4 h-4" />} error={errors.email?.message}
                      success={!errors.email && watch("email").length > 0}
                      {...register("email")} />

                    <div>
                      <Input id="password" type="password" label="Password" placeholder="Create a strong password"
                        icon={<Lock className="w-4 h-4" />} error={errors.password?.message}
                        {...register("password")} />
                      {passwordValue.length > 0 && (
                        <div className="mt-2 flex items-center gap-2">
                          <div className="flex-1 h-1 rounded-full bg-white/[0.06] overflow-hidden">
                            <motion.div className="h-full rounded-full" style={{ backgroundColor: pwdColor }}
                              initial={{ width:0 }} animate={{ width:`${passwordStrength}%` }} transition={{ duration:.3 }} />
                          </div>
                          <span className="text-[10px] font-semibold w-10 text-right" style={{ color: pwdColor }}>{pwdLabel}</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <Input id="confirmPassword" type="password" label="Confirm Password" placeholder="Re-enter your password"
                        icon={<Lock className="w-4 h-4" />} error={errors.confirmPassword?.message}
                        success={!errors.confirmPassword && passwordsMatch === true}
                        {...register("confirmPassword")} />
                      {passwordsMatch !== null && (
                        <div className="mt-2 flex items-center gap-1.5">
                          {passwordsMatch ? (
                            <><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /><span className="text-xs text-emerald-400 font-medium">Passwords match</span></>
                          ) : (
                            <><AlertCircle className="w-3.5 h-3.5 text-red-400" /><span className="text-xs text-red-400 font-medium">Passwords don't match</span></>
                          )}
                        </div>
                      )}
                    </div>

                    <label className="flex items-start gap-2.5 cursor-pointer select-none text-xs text-slate-400 group pt-1">
                      <input type="checkbox"
                        className="w-4 h-4 mt-0.5 rounded border-white/10 bg-black/40 accent-cyan-500 cursor-pointer shrink-0"
                        {...register("terms")} />
                      <span className="group-hover:text-slate-300 transition-colors">
                        I agree to the{" "}
                        <Link href="/terms" className="text-cyan-400 hover:text-cyan-300 font-semibold hover:underline">Terms of Service</Link>
                        {" "}and{" "}
                        <Link href="/privacy" className="text-cyan-400 hover:text-cyan-300 font-semibold hover:underline">Privacy Policy</Link>
                      </span>
                    </label>
                    {errors.terms && (
                      <p className="flex items-center gap-1.5 text-xs text-red-400 font-medium">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />{errors.terms.message}
                      </p>
                    )}

                    <Button type="submit" variant="gradient" size="lg" fullWidth magnetic
                      loading={isSubmitting} iconRight={!isSubmitting ? <ArrowRight className="w-4 h-4" /> : undefined}>
                      {isSubmitting ? "Creating account…" : "Create Account"}
                    </Button>
                  </form>

                  {/* Social logins */}
                  <div className="mt-6 pt-5 border-t border-white/[0.06] space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label:"Google", icon:<Globe className="w-4 h-4 text-red-400" /> },
                        { label:"GitHub", icon:<GithubIcon className="w-4 h-4 text-white" /> },
                      ].map(btn => (
                        <button key={btn.label} type="button"
                          className="flex h-12 items-center justify-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.04] text-sm font-semibold text-slate-300 transition-all hover:bg-white/[0.09] hover:text-white">
                          {btn.icon}<span>{btn.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <p className="mt-6 text-center text-sm text-slate-400">
                    Already have an account?{" "}
                    <Link href="/login" className="font-bold text-cyan-400 hover:text-cyan-300 transition-colors">Sign In</Link>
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

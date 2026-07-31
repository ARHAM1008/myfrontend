"use client";

import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Mail,
  Lock,
  Code2,
  ArrowRight,
  Globe,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { GithubIcon } from "@/components/GithubIcon";
import { Input, Button } from "@/components/ui";
import { authService } from "@/services/authService";
import { fadeUp, slideUp } from "@/animations/variants";
import { useToast } from "@/contexts/ToastContext";

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
  rememberMe: z.boolean().default(false),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { success, error: showError } = useToast();
  const [apiError, setApiError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const emailValue = watch("email");
  const passwordValue = watch("password");

  const passwordStrength = useMemo(() => {
    const pwd = passwordValue || "";
    if (pwd.length === 0) return 0;
    let strength = 0;
    if (pwd.length >= 6) strength += 25;
    if (pwd.length >= 10) strength += 25;
    if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) strength += 25;
    if (/[0-9]/.test(pwd) || /[^A-Za-z0-9]/.test(pwd)) strength += 25;
    return strength;
  }, [passwordValue]);

  const onSubmit = async (data: LoginFormData) => {
    setApiError("");
    try {
      await authService.login(data.email, data.password);
      setShowSuccess(true);
      success("Welcome back!", "You have been logged in successfully.");
      setTimeout(() => router.push("/dashboard"), 800);
    } catch (err: any) {
      const msg =
        err.response?.data?.detail ||
        "Invalid email or password. Please try again.";
      setApiError(msg);
      showError("Login failed", msg);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#050816] text-white overflow-hidden relative font-sans">
      {/* Background effects */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[100px]" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-[100px]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-500/3 rounded-full blur-[120px]" />

      {/* Left Panel: Animation Showcase */}
      <div className="hidden lg:flex flex-1 items-center justify-center relative overflow-hidden border-r border-white/5 bg-[#070b1e]/50">
        <div className="absolute inset-0 bg-grid-pattern opacity-10" />

        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            animate={{ rotate: 360, scale: [1, 1.05, 1] }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            className="w-[450px] h-[450px] rounded-full border border-dashed border-indigo-500/20 flex items-center justify-center"
          >
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
              className="w-[300px] h-[300px] rounded-full border border-double border-cyan-500/10 flex items-center justify-center relative"
            >
              <div className="absolute -top-3 left-1/2 w-6 h-6 rounded-lg bg-indigo-500 flex items-center justify-center text-xs font-bold text-white shadow-lg shadow-indigo-500/50">
                DB
              </div>
              <div className="absolute -bottom-3 left-1/2 w-6 h-6 rounded-lg bg-cyan-500 flex items-center justify-center text-xs font-bold text-white shadow-lg shadow-cyan-500/50">
                API
              </div>
              <div className="absolute top-1/2 -left-3 w-6 h-6 rounded-lg bg-purple-500 flex items-center justify-center text-xs font-bold text-white shadow-lg shadow-purple-500/50">
                MQ
              </div>
            </motion.div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 text-center px-12 space-y-6"
        >
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-indigo-500/20">
            <Code2 className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-4xl font-extrabold tracking-tight">
            Design, Scale,{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400">
              Master
            </span>
          </h2>
          <p className="text-slate-400 text-base max-w-md mx-auto leading-relaxed">
            Welcome to the premier system design simulator. Evaluate databases,
            scale architecture, and chat with AI mentors in real-time.
          </p>
          <div className="flex justify-center gap-4 text-xs font-bold text-slate-500 uppercase tracking-widest pt-4">
            <span>Level Milestones</span>
            <span>•</span>
            <span>Streak Bonuses</span>
            <span>•</span>
            <span>XP Ranks</span>
          </div>
        </motion.div>
      </div>

      {/* Right Panel: Glassmorphic Auth Form */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8 sm:py-12 relative z-10">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={slideUp}
          className="w-full max-w-[440px]"
        >
          <div className="glass-card-static p-7 sm:p-9 border border-white/5 rounded-3xl shadow-2xl">
            {/* Header logo for mobile view */}
            <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center">
                <Code2 className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold tracking-wider">
                CODE<span className="text-cyan-400">MENTOR</span>
              </span>
            </div>

            <div className="space-y-2 mb-7">
              <h1 className="text-3xl font-black text-white">Sign In</h1>
              <p className="text-sm text-slate-400">
                Access your futuristic coding sandbox
              </p>
            </div>

            <AnimatePresence mode="wait">
              {showSuccess ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center py-12 gap-4"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                    className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center"
                  >
                    <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                  </motion.div>
                  <p className="text-lg font-bold text-white">
                    Login Successful!
                  </p>
                  <p className="text-sm text-slate-400">
                    Redirecting to dashboard...
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="form"
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {apiError && (
                    <motion.div
                      variants={fadeUp}
                      initial="hidden"
                      animate="visible"
                      className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-start gap-2.5 mb-5"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{apiError}</span>
                    </motion.div>
                  )}

                  <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-5"
                  >
                    <Input
                      id="email"
                      type="email"
                      label="Email Address"
                      placeholder="you@example.com"
                      icon={<Mail className="w-5 h-5" />}
                      error={errors.email?.message}
                      success={!errors.email && emailValue && emailValue.length > 0}
                      {...register("email")}
                    />

                    <div>
                      <Input
                        id="password"
                        type="password"
                        label="Password"
                        placeholder="Enter your password"
                        icon={<Lock className="w-5 h-5" />}
                        error={errors.password?.message}
                        {...register("password")}
                      />

                      {/* Password strength bar */}
                      {passwordValue && passwordValue.length > 0 && (
                        <div className="mt-2 flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
                            <motion.div
                              className="h-full rounded-full"
                              style={{
                                backgroundColor:
                                  passwordStrength <= 25
                                    ? "#EF4444"
                                    : passwordStrength <= 50
                                    ? "#F59E0B"
                                    : passwordStrength <= 75
                                    ? "#3B82F6"
                                    : "#10B981",
                              }}
                              initial={{ width: 0 }}
                              animate={{ width: `${passwordStrength}%` }}
                              transition={{ duration: 0.3 }}
                            />
                          </div>
                          <span className="text-[10px] font-semibold text-slate-500 w-12 text-right">
                            {passwordStrength <= 25
                              ? "Weak"
                              : passwordStrength <= 50
                              ? "Fair"
                              : passwordStrength <= 75
                              ? "Good"
                              : "Strong"}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs sm:text-sm text-slate-400 pt-1">
                      <label className="flex items-center gap-2.5 cursor-pointer select-none group">
                        <input
                          type="checkbox"
                          className="w-4 h-4 rounded border-white/10 bg-black/40 accent-cyan-500 text-cyan-500 focus:ring-0 focus:ring-offset-0 cursor-pointer transition-all"
                          {...register("rememberMe")}
                        />
                        <span className="group-hover:text-slate-300 transition-colors">Remember me</span>
                      </label>
                      <Link
                        href="/forgot-password"
                        className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors hover:underline"
                      >
                        Forgot password?
                      </Link>
                    </div>

                    <Button
                      type="submit"
                      variant="gradient"
                      size="lg"
                      fullWidth
                      loading={isSubmitting}
                      disabled={isSubmitting}
                      iconRight={
                        !isSubmitting ? (
                          <ArrowRight className="w-4 h-4" />
                        ) : undefined
                      }
                    >
                      {isSubmitting ? "Signing in..." : "Enter Dashboard"}
                    </Button>
                  </form>

                  {/* Social Logins */}
                  <div className="mt-7 pt-6 border-t border-white/5 space-y-4">
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-[#0F172A]/80 backdrop-blur-sm px-3 py-1 text-slate-500 font-bold tracking-widest rounded-full">
                        Or Continue With
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-5">
                      <button
                        type="button"
                        className="flex items-center justify-center gap-2.5 h-12 px-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/10 transition-all text-sm font-semibold text-slate-300 hover:text-white group"
                      >
                        <Globe className="w-4 h-4 text-red-400 group-hover:scale-110 transition-transform" />
                        <span>Google</span>
                      </button>
                      <button
                        type="button"
                        className="flex items-center justify-center gap-2.5 h-12 px-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/10 transition-all text-sm font-semibold text-slate-300 hover:text-white group"
                      >
                        <GithubIcon className="w-4 h-4 text-white group-hover:scale-110 transition-transform" />
                        <span>GitHub</span>
                      </button>
                    </div>
                  </div>

                  <p className="mt-7 text-center text-sm text-slate-400">
                    New to Code Mentor?{" "}
                    <Link
                      href="/register"
                      className="text-cyan-400 hover:text-cyan-300 font-bold transition-colors"
                    >
                      Create Account
                    </Link>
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
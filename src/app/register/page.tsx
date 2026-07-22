"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Mail, Lock, User, Code2, ArrowRight, Globe, AlertCircle } from "lucide-react";
import { GithubIcon } from "@/components/GithubIcon";
import { authService } from "@/services/authService";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [nameFocused, setNameFocused] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [confirmFocused, setConfirmFocused] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please verify your typing.");
      return;
    }

    setLoading(true);
    try {
      await authService.register(name, email, password);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Registration failed. That email might already be in use.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#050816] text-white overflow-hidden relative font-sans">
      {/* Background radial glows */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[100px]" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-[100px]" />

      {/* Left Panel: 3D-like Animation Showcase */}
      <div className="hidden lg:flex flex-1 items-center justify-center relative overflow-hidden border-r border-white/5 bg-[#070b1e]/50">
        <div className="absolute inset-0 bg-grid-pattern opacity-10" />
        
        {/* Animated Cyber Grid */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            animate={{
              rotate: -360,
              scale: [1, 1.05, 1],
            }}
            transition={{
              duration: 25,
              repeat: Infinity,
              ease: "linear",
            }}
            className="w-[450px] h-[450px] rounded-full border border-dashed border-purple-500/20 flex items-center justify-center"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
              className="w-[300px] h-[300px] rounded-full border border-double border-cyan-500/10 flex items-center justify-center relative"
            >
              <div className="absolute -top-3 left-1/2 w-6 h-6 rounded-lg bg-indigo-500 flex items-center justify-center text-xs font-bold text-white shadow-lg shadow-indigo-500/50">XP</div>
              <div className="absolute -bottom-3 left-1/2 w-6 h-6 rounded-lg bg-emerald-500 flex items-center justify-center text-xs font-bold text-white shadow-lg shadow-emerald-500/50">LVL</div>
              <div className="absolute top-1/2 -right-3 w-6 h-6 rounded-lg bg-purple-500 flex items-center justify-center text-xs font-bold text-white shadow-lg shadow-purple-500/50">DEV</div>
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
            Level Up Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Dev Ranks</span>
          </h2>
          <p className="text-slate-400 text-base max-w-md mx-auto leading-relaxed">
            Create your account to track challenges, log daily streaks, unlock custom coding achievements, and access detailed feedback.
          </p>
          <div className="flex justify-center gap-4 text-xs font-bold text-slate-500 uppercase tracking-widest pt-4">
            <span>9 Design Metrics</span>
            <span>•</span>
            <span>Interactive IDE</span>
            <span>•</span>
            <span>AI Chats</span>
          </div>
        </motion.div>
      </div>

      {/* Right Panel: Glassmorphic Auth Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 relative z-10">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, type: "spring" }}
          className="w-full max-w-md"
        >
          {/* Main Card */}
          <div className="glass-card-static p-8 md:p-10 border border-white/5 rounded-3xl shadow-2xl">
            {/* Header logo for mobile view */}
            <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center">
                <Code2 className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold tracking-wider">CODE<span className="text-cyan-400">MENTOR</span></span>
            </div>

            <div className="space-y-2 mb-8">
              <h1 className="text-3xl font-black text-white">Create Account</h1>
              <p className="text-sm text-slate-400">Sign up and unlock your coding potential</p>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-start gap-2.5 mb-6"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Full Name Field with Floating Label */}
              <div className="relative">
                <div className="relative flex items-center">
                  <User className={`absolute left-4 w-5 h-5 transition-colors ${nameFocused || name ? "text-cyan-400" : "text-slate-500"}`} />
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onFocus={() => setNameFocused(true)}
                    onBlur={() => setNameFocused(false)}
                    className="input-field !pl-12 !pt-6 !pb-2"
                    required
                  />
                  <label
                    htmlFor="name"
                    className={`absolute left-12 top-1/2 -translate-y-1/2 pointer-events-none text-sm transition-all duration-200 origin-left ${
                      nameFocused || name
                        ? "top-3.5 scale-75 text-cyan-400 font-semibold"
                        : "text-slate-500"
                    }`}
                  >
                    Full Name
                  </label>
                </div>
              </div>

              {/* Email Field with Floating Label */}
              <div className="relative">
                <div className="relative flex items-center">
                  <Mail className={`absolute left-4 w-5 h-5 transition-colors ${emailFocused || email ? "text-cyan-400" : "text-slate-500"}`} />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => setEmailFocused(true)}
                    onBlur={() => setEmailFocused(false)}
                    className="input-field !pl-12 !pt-6 !pb-2"
                    required
                  />
                  <label
                    htmlFor="email"
                    className={`absolute left-12 top-1/2 -translate-y-1/2 pointer-events-none text-sm transition-all duration-200 origin-left ${
                      emailFocused || email
                        ? "top-3.5 scale-75 text-cyan-400 font-semibold"
                        : "text-slate-500"
                    }`}
                  >
                    Email Address
                  </label>
                </div>
              </div>

              {/* Password Field with Floating Label */}
              <div className="relative">
                <div className="relative flex items-center">
                  <Lock className={`absolute left-4 w-5 h-5 transition-colors ${passwordFocused || password ? "text-cyan-400" : "text-slate-500"}`} />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setPasswordFocused(true)}
                    onBlur={() => setPasswordFocused(false)}
                    className="input-field !pl-12 !pr-12 !pt-6 !pb-2"
                    required
                    minLength={6}
                  />
                  <label
                    htmlFor="password"
                    className={`absolute left-12 top-1/2 -translate-y-1/2 pointer-events-none text-sm transition-all duration-200 origin-left ${
                      passwordFocused || password
                        ? "top-3.5 scale-75 text-cyan-400 font-semibold"
                        : "text-slate-500"
                    }`}
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 text-slate-500 hover:text-white transition-colors"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password Field with Floating Label */}
              <div className="relative">
                <div className="relative flex items-center">
                  <Lock className={`absolute left-4 w-5 h-5 transition-colors ${confirmFocused || confirmPassword ? "text-cyan-400" : "text-slate-500"}`} />
                  <input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    onFocus={() => setConfirmFocused(true)}
                    onBlur={() => setConfirmFocused(false)}
                    className="input-field !pl-12 !pr-12 !pt-6 !pb-2"
                    required
                    minLength={6}
                  />
                  <label
                    htmlFor="confirmPassword"
                    className={`absolute left-12 top-1/2 -translate-y-1/2 pointer-events-none text-sm transition-all duration-200 origin-left ${
                      confirmFocused || confirmPassword
                        ? "top-3.5 scale-75 text-cyan-400 font-semibold"
                        : "text-slate-500"
                    }`}
                  >
                    Confirm Password
                  </label>
                </div>
              </div>

              {/* Terms Checkbox */}
              <label className="flex items-start gap-2 cursor-pointer select-none text-xs text-slate-400">
                <input
                  type="checkbox"
                  required
                  className="w-4 h-4 mt-0.5 rounded border-white/10 bg-black/40 accent-cyan-500 text-cyan-500 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                />
                <span>I agree to the Terms of Service and Privacy Policy, enabling dynamic profile scoring.</span>
              </label>

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="btn-gradient w-full justify-center !py-3.5 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed font-bold"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <span className="flex items-center gap-1.5 justify-center">
                    Create Account <ArrowRight className="w-4 h-4" />
                  </span>
                )}
              </button>
            </form>

            {/* Social Logins */}
            <div className="mt-6 pt-5 border-t border-white/5 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition-all text-sm font-semibold text-slate-300"
                >
                  <Globe className="w-4 h-4 text-red-400" />
                  <span>Google</span>
                </button>
                <button
                  type="button"
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition-all text-sm font-semibold text-slate-300"
                >
                  <GithubIcon className="w-4 h-4 text-white" />
                  <span>GitHub</span>
                </button>
              </div>
            </div>

            {/* Login redirection */}
            <p className="mt-6 text-center text-sm text-slate-400">
              Already have an account?{" "}
              <Link href="/login" className="text-cyan-400 hover:text-cyan-300 font-bold transition-colors">
                Sign In
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

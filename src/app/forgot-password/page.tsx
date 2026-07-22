"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Mail, Code2, ArrowLeft, AlertCircle } from "lucide-react";
import { authService } from "@/services/authService";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      setSent(true);
    } catch {
      setSent(true); // Always show success to prevent email enumeration
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050816] text-white px-6 font-sans relative overflow-hidden">
      {/* Background glow elements */}
      <div className="absolute top-1/4 left-1/4 w-[450px] h-[450px] bg-indigo-500/5 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/4 right-1/4 w-[450px] h-[450px] bg-cyan-500/5 rounded-full blur-[100px]" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, type: "spring" }}
        className="w-full max-w-md relative z-10"
      >
        <div className="glass-card-static p-8 md:p-10 border border-white/5 rounded-3xl shadow-2xl">
          <div className="flex items-center gap-2 mb-8 justify-center">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center">
              <Code2 className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold tracking-wider">CODE<span className="text-cyan-400">MENTOR</span></span>
          </div>

          {sent ? (
            <div className="text-center py-6 space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-2">
                <Mail className="w-8 h-8 text-emerald-400" />
              </div>
              <div>
                <h1 className="text-2xl font-bold mb-2">Check Your Inbox</h1>
                <p className="text-slate-400 text-sm leading-relaxed max-w-sm mx-auto">
                  If an account exists for <strong className="text-white">{email}</strong>, we have sent instructions to reset your password.
                </p>
              </div>
              <Link href="/login" className="btn-gradient inline-flex items-center gap-2 justify-center w-full !py-3 rounded-xl font-bold">
                <ArrowLeft className="w-4 h-4" /> Back to Login
              </Link>
            </div>
          ) : (
            <>
              <div className="space-y-2 mb-8 text-center">
                <h1 className="text-2xl font-black text-white">Forgot Password?</h1>
                <p className="text-sm text-slate-400">Recover your cloud architect dashboard access</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Email input with floating label */}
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

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-gradient w-full justify-center !py-3.5 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed font-bold"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    "Send Reset Link"
                  )}
                </button>
              </form>

              <p className="text-center mt-8 text-sm text-slate-400">
                <Link href="/login" className="text-cyan-400 hover:text-cyan-300 font-bold inline-flex items-center gap-1.5 transition-colors">
                  <ArrowLeft className="w-4 h-4" /> Back to Sign In
                </Link>
              </p>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}

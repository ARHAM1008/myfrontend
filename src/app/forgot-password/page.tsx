"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Mail, Code2, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Input, Button } from "@/components/ui";
import { authService } from "@/services/authService";
import { slideUp } from "@/animations/variants";
import { useToast } from "@/contexts/ToastContext";

export default function ForgotPasswordPage() {
  const { success } = useToast();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      setSent(true);
      success("Reset link sent", "Check your email for instructions.");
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
        initial="hidden"
        animate="visible"
        variants={slideUp}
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
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-6 space-y-6"
            >
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400" />
              </div>
              <div>
                <h1 className="text-2xl font-bold mb-2">Check Your Inbox</h1>
                <p className="text-slate-400 text-sm leading-relaxed max-w-sm mx-auto">
                  If an account exists for <strong className="text-white">{email}</strong>, we have sent instructions to reset your password.
                </p>
              </div>
              <Button as="a" href="/login" variant="gradient" size="lg" fullWidth icon={<ArrowLeft className="w-4 h-4" />}>
                Back to Login
              </Button>
            </motion.div>
          ) : (
            <>
              <div className="space-y-2 mb-8 text-center">
                <h1 className="text-2xl font-black text-white">Forgot Password?</h1>
                <p className="text-sm text-slate-400">Recover your cloud architect dashboard access</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <Input
                  id="email"
                  type="email"
                  label="Email Address"
                  icon={<Mail className="w-5 h-5" />}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <Button
                  type="submit"
                  variant="gradient"
                  size="lg"
                  fullWidth
                  loading={loading}
                >
                  Send Reset Link
                </Button>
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
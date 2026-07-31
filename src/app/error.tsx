"use client";

import { motion } from "framer-motion";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui";
import { fadeUp, scaleIn } from "@/animations/variants";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050816] text-white px-6 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-[450px] h-[450px] bg-red-500/5 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/4 right-1/4 w-[450px] h-[450px] bg-amber-500/5 rounded-full blur-[100px]" />

      <motion.div
        initial="hidden"
        animate="visible"
        variants={scaleIn}
        className="relative z-10 text-center max-w-lg"
      >
        <motion.div
          variants={fadeUp}
          className="w-24 h-24 rounded-3xl bg-gradient-to-br from-red-500/20 to-amber-500/20 border border-white/10 flex items-center justify-center mx-auto mb-8"
        >
          <AlertTriangle className="w-12 h-12 text-amber-400" />
        </motion.div>

        <motion.h1
          variants={fadeUp}
          className="text-7xl md:text-9xl font-black tracking-tight"
        >
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-amber-400">
            500
          </span>
        </motion.h1>

        <motion.h2 variants={fadeUp} className="mt-4 text-2xl font-bold text-white">
          Something Went Wrong
        </motion.h2>

        <motion.p variants={fadeUp} className="mt-3 text-slate-400 leading-relaxed">
          An unexpected error occurred. Our team has been notified. Please try again or return home.
        </motion.p>

        {error.digest && (
          <motion.p variants={fadeUp} className="mt-4 text-xs text-slate-600 font-mono">
            Error ID: {error.digest}
          </motion.p>
        )}

        <motion.div variants={fadeUp} className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={reset} variant="gradient" size="lg" icon={<RefreshCw className="w-4 h-4" />}>
            Try Again
          </Button>
          <Button as="a" href="/" variant="outline" size="lg" icon={<Home className="w-4 h-4" />}>
            Go Home
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}
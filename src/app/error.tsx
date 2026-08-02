"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // log to error service in production
    console.error("[ErrorBoundary]", error);
  }, [error]);

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#050816] px-6 text-white">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-red-500/8 blur-[100px]" />
        <div className="absolute -right-40 bottom-20 h-96 w-96 rounded-full bg-orange-500/8 blur-[100px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative flex max-w-md flex-col items-center text-center"
      >
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/15 border border-red-500/25">
          <AlertTriangle className="h-8 w-8 text-red-400" />
        </div>

        <h1 className="mb-2 text-2xl font-black text-white">Something went wrong</h1>
        <p className="mb-2 text-sm text-slate-400 leading-relaxed">
          An unexpected error occurred. The issue has been logged.
        </p>
        {error.digest && (
          <p className="mb-6 font-mono text-[10px] text-slate-600 border border-white/5 bg-white/[0.03] rounded-lg px-3 py-1.5">
            Error ID: {error.digest}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={reset}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-red-600/80 to-orange-500/80 px-5 text-sm font-bold text-white hover:brightness-110 transition-all"
          >
            <RefreshCw className="h-4 w-4" />
            Try again
          </button>
          <Link
            href="/dashboard"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-5 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition-all"
          >
            <Home className="h-4 w-4" />
            Dashboard
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

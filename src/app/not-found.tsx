"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Home, ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui";
import { fadeUp, scaleIn } from "@/animations/variants";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050816] text-white px-6 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-[450px] h-[450px] bg-indigo-500/5 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/4 right-1/4 w-[450px] h-[450px] bg-cyan-500/5 rounded-full blur-[100px]" />

      <motion.div
        initial="hidden"
        animate="visible"
        variants={scaleIn}
        className="relative z-10 text-center max-w-lg"
      >
        <motion.div
          variants={fadeUp}
          className="w-24 h-24 rounded-3xl bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 border border-white/10 flex items-center justify-center mx-auto mb-8"
        >
          <Compass className="w-12 h-12 text-cyan-400" />
        </motion.div>

        <motion.h1
          variants={fadeUp}
          className="text-7xl md:text-9xl font-black tracking-tight"
        >
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-500 to-cyan-400">
            404
          </span>
        </motion.h1>

        <motion.h2 variants={fadeUp} className="mt-4 text-2xl font-bold text-white">
          Page Not Found
        </motion.h2>

        <motion.p variants={fadeUp} className="mt-3 text-slate-400 leading-relaxed">
          The page you're looking for seems to have drifted into another dimension. Let's get you back on track.
        </motion.p>

        <motion.div variants={fadeUp} className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Button as="a" href="/" variant="gradient" size="lg" icon={<Home className="w-4 h-4" />}>
            Go Home
          </Button>
          <Button as="a" href="/dashboard" variant="outline" size="lg" icon={<ArrowLeft className="w-4 h-4" />}>
            Dashboard
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}
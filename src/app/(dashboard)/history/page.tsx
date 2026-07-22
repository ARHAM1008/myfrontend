"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { History as HistoryIcon, Clock, BookOpen, ChevronRight, Award } from "lucide-react";
import { interviewService } from "@/services/interviewService";
import { getDifficultyColor, getScoreColor, formatScore, formatDate } from "@/lib/utils";
import type { InterviewDetail } from "@/types";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};
const stagger = { visible: { transition: { staggerChildren: 0.06 } } };

export default function HistoryPage() {
  const [interviews, setInterviews] = useState<InterviewDetail[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    interviewService.getHistory()
      .then((res) => setInterviews(res.interviews))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6 font-sans">
      <motion.div variants={fadeUp} className="flex justify-between items-center border-b border-white/5 pb-4">
        <div>
          <h1 className="text-3xl font-black">Interview History</h1>
          <p className="text-sm text-slate-400 mt-1">Review your past evaluations and feedback milestones</p>
        </div>
        <div className="w-10 h-10 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-center">
          <HistoryIcon className="w-5 h-5 text-indigo-400" />
        </div>
      </motion.div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-24 rounded-2xl" />
          ))}
        </div>
      ) : interviews.length === 0 ? (
        <motion.div variants={fadeUp} className="glass-card-static p-16 text-center border border-white/5 rounded-3xl">
          <HistoryIcon className="w-16 h-16 mx-auto mb-4 text-slate-600 animate-pulse" />
          <h3 className="text-xl font-bold mb-2">No Evaluations Yet</h3>
          <p className="text-slate-400 text-sm mb-6 max-w-sm mx-auto">Complete your first system design challenge to save architecture history logs.</p>
          <Link href="/challenges" className="btn-gradient text-sm rounded-xl">
            Browse Stacks
          </Link>
        </motion.div>
      ) : (
        <motion.div variants={stagger} className="space-y-4">
          {interviews.map((interview) => (
            <motion.div key={interview.id} variants={fadeUp}>
              <Link
                href={`/feedback/${interview.id}`}
                className="glass-card flex items-center justify-between p-5 hover:border-indigo-500/20 hover:bg-white/[0.04] transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 flex items-center justify-center shrink-0 border border-indigo-500/10">
                    <BookOpen className="w-5.5 h-5.5 text-indigo-400" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-sm md:text-base text-white group-hover:text-cyan-400 transition-colors">
                      {interview.challenge_title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${getDifficultyColor(interview.challenge_difficulty)}`}>
                        {interview.challenge_difficulty}
                      </span>
                      <span className="text-xs text-slate-500 flex items-center gap-1.5 font-medium">
                        <Clock className="w-3.5 h-3.5 text-slate-600" />
                        {interview.completed_at ? formatDate(interview.completed_at) : "In progress"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {interview.score && (
                    <div className="text-right">
                      <p className={`text-xl md:text-2xl font-black ${getScoreColor(interview.score.overall_score)}`}>
                        {formatScore(interview.score.overall_score)}%
                      </p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase mt-0.5">Overall Grade</p>
                    </div>
                  )}
                  <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-cyan-400 transition-colors" />
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}

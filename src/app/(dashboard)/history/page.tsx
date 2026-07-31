"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { History as HistoryIcon, Clock, BookOpen, ChevronRight } from "lucide-react";
import { Card, Badge, Skeleton, EmptyState, Button } from "@/components/ui";
import { interviewService } from "@/services/interviewService";
import { getDifficultyColor, getScoreColor, formatScore, formatDate } from "@/lib/utils";
import { fadeUp, staggerContainer, staggerFast } from "@/animations/variants";
import type { InterviewDetail } from "@/types";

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
    <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="space-y-6 font-sans">
      {/* Header */}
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
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
        </div>
      ) : interviews.length === 0 ? (
        <EmptyState
          icon={<HistoryIcon className="w-8 h-8 text-slate-600" />}
          title="No Evaluations Yet"
          description="Complete your first system design challenge to save architecture history logs."
          action={<Button as="a" href="/challenges" variant="gradient" size="md">Browse Challenges</Button>}
          size="lg"
        />
      ) : (
        <motion.div variants={staggerFast} className="space-y-4">
          {interviews.map((interview) => (
            <motion.div key={interview.id} variants={fadeUp}>
              <Link href={`/feedback/${interview.id}`}>
                <Card hover className="p-5 group">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 flex items-center justify-center shrink-0 border border-indigo-500/10">
                        <BookOpen className="w-5 h-5 text-indigo-400" />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <h3 className="font-bold text-sm md:text-base text-white group-hover:text-cyan-400 transition-colors truncate">
                          {interview.challenge_title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-3">
                          <Badge variant={
                            interview.challenge_difficulty === "easy" ? "success" :
                            interview.challenge_difficulty === "medium" ? "warning" :
                            interview.challenge_difficulty === "hard" ? "danger" : "default"
                          } size="sm">
                            {interview.challenge_difficulty}
                          </Badge>
                          <span className="text-xs text-slate-500 flex items-center gap-1.5 font-medium">
                            <Clock className="w-3.5 h-3.5 text-slate-600" />
                            {interview.completed_at ? formatDate(interview.completed_at) : "In progress"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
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
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
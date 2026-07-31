"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Filter, Search } from "lucide-react";
import ChallengeCard from "@/components/ChallengeCard";
import { Card, EmptyState, Skeleton, Badge } from "@/components/ui";
import { challengeService } from "@/services/challengeService";
import { fadeUp, staggerContainer, staggerFast } from "@/animations/variants";
import type { Challenge } from "@/types";

export default function ChallengesPage() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("");

  useEffect(() => {
    loadChallenges();
  }, [difficulty]);

  const loadChallenges = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (difficulty) params.difficulty = difficulty;
      if (search) params.search = search;
      const res = await challengeService.getAll(params);
      setChallenges(res.challenges);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    loadChallenges();
  };

  const filtered = challenges.filter((challenge) =>
    !search ||
    challenge.title.toLowerCase().includes(search.toLowerCase()) ||
    challenge.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="space-y-6 pb-10">
      {/* Header */}
      <motion.section variants={fadeUp}>
        <Card className="p-6 md:p-8">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-wide text-cyan-300">Challenge Library</p>
              <h1 className="mt-2 text-3xl font-black tracking-tight text-white md:text-5xl">Choose your next system design drill.</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">Filter by difficulty, scan XP and time, then jump straight into a mock architecture review.</p>
            </div>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-300/10 text-cyan-200">
              <BookOpen className="h-6 w-6" />
            </div>
          </div>
        </Card>
      </motion.section>

      {/* Search & Filter */}
      <motion.section variants={fadeUp}>
        <Card className="p-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
            <form onSubmit={handleSearch} className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search challenge titles or descriptions..."
                className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.055] pl-12 pr-4 text-sm font-medium text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-300/40 focus:bg-white/[0.075]"
              />
            </form>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.055] text-slate-400">
                <Filter className="h-4 w-4" />
              </div>
              {["", "easy", "medium", "hard"].map((item) => (
                <button
                  key={item || "all"}
                  onClick={() => setDifficulty(item)}
                  className={`h-10 rounded-xl border px-4 text-sm font-bold transition ${
                    difficulty === item
                      ? "border-cyan-300/40 bg-cyan-300/10 text-cyan-200"
                      : "border-white/10 bg-white/[0.045] text-slate-400 hover:bg-white/[0.07] hover:text-white"
                  }`}
                >
                  {item === "" ? "All" : item.charAt(0).toUpperCase() + item.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </Card>
      </motion.section>

      {/* Challenge Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => <Skeleton key={item} className="h-72 rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6 text-slate-600" />}
          title="No challenges found"
          description="Try adjusting your search or filters to find challenges."
          size="lg"
        />
      ) : (
        <motion.div variants={staggerFast} className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((challenge, index) => <ChallengeCard key={challenge.id} challenge={challenge} index={index} />)}
        </motion.div>
      )}
    </motion.div>
  );
}
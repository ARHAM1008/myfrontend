"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Search, Filter, Clock, ArrowRight, Server, BookOpen } from "lucide-react";
import { challengeService } from "@/services/challengeService";
import { getDifficultyColor } from "@/lib/utils";
import type { Challenge } from "@/types";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

const stagger = { visible: { transition: { staggerChildren: 0.06 } } };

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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadChallenges();
  };

  const filtered = challenges.filter(c =>
    !search || c.title.toLowerCase().includes(search.toLowerCase()) || c.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
      <motion.div variants={fadeUp}>
        <h1 className="text-3xl font-bold">Challenge Library</h1>
        <p className="text-slate-400 mt-1">Pick a system design challenge to practice</p>
      </motion.div>

      {/* Search & Filters */}
      <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4">
        <form onSubmit={handleSearch} className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search challenges..."
            className="input-field !pl-12"
          />
        </form>
        <div className="flex gap-2">
          {["", "easy", "medium", "hard"].map((d) => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                difficulty === d
                  ? "border-blue-500/50 bg-blue-500/20 text-blue-400"
                  : "border-white/10 bg-white/5 text-slate-400 hover:bg-white/10"
              }`}
            >
              {d === "" ? "All" : d.charAt(0).toUpperCase() + d.slice(1)}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Challenge Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="skeleton h-64 rounded-2xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card-static p-16 text-center">
          <BookOpen className="w-16 h-16 mx-auto mb-4 text-slate-600" />
          <h3 className="text-xl font-semibold mb-2">No Challenges Found</h3>
          <p className="text-slate-400">Try adjusting your search or filters</p>
        </div>
      ) : (
        <motion.div variants={stagger} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((challenge) => (
            <motion.div key={challenge.id} variants={fadeUp}>
              <Link href={`/interview/${challenge.id}`} className="block glass-card p-6 group h-full">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/20 flex items-center justify-center">
                    <Server className="w-6 h-6 text-blue-400" />
                  </div>
                  <span className={`badge ${getDifficultyColor(challenge.difficulty)}`}>
                    {challenge.difficulty}
                  </span>
                </div>

                <h3 className="text-lg font-semibold mb-2 group-hover:text-blue-400 transition-colors">
                  {challenge.title}
                </h3>

                <p className="text-sm text-slate-400 mb-4 line-clamp-3">
                  {challenge.description}
                </p>

                <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="w-3.5 h-3.5" />
                    {challenge.estimated_time} min
                  </div>
                  <div className="flex items-center gap-1 text-sm text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    Start <ArrowRight className="w-4 h-4" />
                  </div>
                </div>

                {challenge.tags && challenge.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {challenge.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="text-xs px-2 py-0.5 rounded-md bg-white/5 text-slate-500">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}

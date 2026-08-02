import Link from "next/link";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#050816] px-6 text-white">
      {/* Background blobs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-indigo-500/10 blur-[100px]" />
        <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-cyan-500/10 blur-[100px]" />
      </div>

      {/* Glitch 404 */}
      <div className="relative mb-6 select-none">
        <p
          className="glitch-text relative font-black text-[120px] leading-none tracking-tighter text-white/10 sm:text-[180px]"
          data-text="404"
          aria-hidden="true"
        >
          404
        </p>
        <p className="absolute inset-0 flex items-center justify-center text-[120px] font-black leading-none tracking-tighter text-white sm:text-[180px]">
          404
        </p>
      </div>

      <h1 className="mb-3 text-2xl font-black text-white sm:text-3xl">
        Page not found
      </h1>
      <p className="mb-8 max-w-sm text-center text-sm text-slate-400 leading-relaxed">
        This page doesn't exist or was moved. Head back to the dashboard to keep coding.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/dashboard"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-6 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 hover:brightness-110 transition-all"
        >
          Back to Dashboard
        </Link>
        <Link
          href="/challenges"
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition-all"
        >
          Browse Challenges
        </Link>
      </div>

      <p className="mt-10 text-[11px] text-slate-700">
        CodeMentor · AI Developer Platform
      </p>
    </div>
  );
}

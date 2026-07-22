"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Editor from "@monaco-editor/react";
import {
  Code2, Play, Terminal, HelpCircle, FileText, ChevronRight,
  FolderOpen, Settings, AlertCircle, Compass, FileCode, CheckCircle,
  Eye, EyeOff, Sparkles, Award, Cpu, ShieldAlert, BookOpen, Clock
} from "lucide-react";
import { useGamification } from "@/context/GamificationContext";

// Initial mock files
const MOCK_FILES: Record<string, { name: string; content: string; language: string }> = {
  "index.js": {
    name: "index.js",
    language: "javascript",
    content: `// ─── CodeMentor Microservice Pipeline ────────────────────────
// Practice optimization and clean code principles here.

const express = require('express');
const app = express();
app.use(express.json());

// Simulated API route with redundancy
app.post('/api/data-pipeline', (req, res) => {
  const { data, source } = req.body;
  
  if (!data) {
    return res.status(400).json({ error: "Missing pipeline payload" });
  }
  
  console.log(\`[Pipeline] Received batch from \${source}\`);
  
  // TODO: Implement distributed queue fallback
  const processed = data.map(item => ({
    ...item,
    processed_at: new Date().toISOString(),
    status: "ACK"
  }));
  
  res.status(200).json({ success: true, count: processed.length, items: processed });
});

const PORT = 3000;
app.listen(PORT, () => console.log(\`Service running on http://localhost:\${PORT}\`));
`
  },
  "README.md": {
    name: "README.md",
    language: "markdown",
    content: `# CodeMentor Playground Sandbox

Welcome to the interactive coding workspace. 

### Current Goal:
Optimize the API pipeline inside \`index.js\` to support fault tolerance and distributed queueing features.

### Available Terminal Commands:
- \`node index.js\` : Run the API service.
- \`npm run test\` : Run automated pipeline mock validations.
- \`clear\` : Clear the terminal logs.
`
  },
  "db.config.json": {
    name: "db.config.json",
    language: "json",
    content: `{
  "connectionString": "postgresql://cm_user:cm_pass@localhost:5432/mentor_db",
  "pool": {
    "min": 2,
    "max": 20,
    "idleTimeoutMillis": 30000
  },
  "cacheEnabled": true,
  "cacheTtlSeconds": 300
}
`
  }
};

export default function MonacoEditorPage() {
  const { addXP } = useGamification();
  const [activeFile, setActiveFile] = useState("index.js");
  const [code, setCode] = useState(MOCK_FILES["index.js"].content);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    "CodeMentor Cloud Terminal v1.4.0",
    "Type commands to compile or test. Try 'node index.js' or 'npm run test'",
    "cm-sandbox$ "
  ]);
  const [terminalInput, setTerminalInput] = useState("");
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([
    "💡 Consider wrapping req.body parsing in a try-catch for scale robustness.",
    "🚀 Enable Keep-Alive headers in production configurations to save overhead.",
    "💎 DB Connection pool max (20) should align with container limits."
  ]);
  const [isCompiling, setIsCompiling] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [timeSpent, setTimeSpent] = useState(0);
  const [cursorPos, setCursorPos] = useState({ line: 1, column: 1 });
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  // Time tracker
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeSpent((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Update code content on file switch
  const selectFile = (fileName: string) => {
    // Save current file content first
    MOCK_FILES[activeFile].content = code;
    setActiveFile(fileName);
    setCode(MOCK_FILES[fileName].content);
  };

  const handleEditorChange = (val: string | undefined) => {
    if (val !== undefined) setCode(val);
  };

  // Run mock terminal actions
  const runTerminalCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const command = terminalInput.trim().toLowerCase();
    let newLogs = [...terminalLogs];
    newLogs[newLogs.length - 1] = `cm-sandbox$ ${terminalInput}`;

    if (command === "clear") {
      newLogs = ["cm-sandbox$ "];
    } else if (command === "node index.js") {
      setIsCompiling(true);
      newLogs.push("Running: node index.js...");
      setTimeout(() => {
        newLogs.push("[Pipeline] Service starting on Port 3000");
        newLogs.push("[Pipeline] Connection to PostgreSQL established (20 max connections)");
        newLogs.push("cm-sandbox$ ");
        setTerminalLogs([...newLogs]);
        setIsCompiling(false);
      }, 1000);
      setTerminalInput("");
      return;
    } else if (command === "npm run test" || command === "npm test") {
      setIsCompiling(true);
      newLogs.push("Running: npm run test...");
      setTimeout(() => {
        newLogs.push("✓ GET /api/data-pipeline is active (45ms)");
        newLogs.push("✓ POST /api/data-pipeline returns 400 on empty payload (22ms)");
        newLogs.push("✓ Database connection pooling handles concurrent loads (140ms)");
        newLogs.push("---------------------------------------");
        newLogs.push("TEST SUMMARY: 3/3 passed (100% success)");
        newLogs.push("cm-sandbox$ ");
        setTerminalLogs([...newLogs]);
        setIsCompiling(false);
      }, 1200);
      setTerminalInput("");
      return;
    } else {
      newLogs.push(`Command not recognized: '${command}'. Try 'node index.js' or 'npm run test'.`);
      newLogs.push("cm-sandbox$ ");
    }

    setTerminalLogs(newLogs);
    setTerminalInput("");
  };

  const submitSolution = () => {
    setShowSubmitModal(true);
  };

  const confirmSubmit = () => {
    addXP(150, "Solved Playground Architecture Pipeline Scenario");
    setShowSubmitModal(false);
    let newLogs = [...terminalLogs];
    newLogs.push("✓ SOLVED: Code submission uploaded and verified by AI Mentor! +150 XP awarded!");
    newLogs.push("cm-sandbox$ ");
    setTerminalLogs(newLogs);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* Editor Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">Sandbox Playground</span>
            <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-[10px] text-indigo-400 font-bold uppercase">React 19 Core</span>
          </div>
          <h1 className="text-3xl font-black mt-1">Monaco Code Editor</h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/5 text-sm font-semibold">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span>Active Time: {formatTime(timeSpent)}</span>
          </div>
          <button
            onClick={() => setFocusMode(!focusMode)}
            className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all ${
              focusMode
                ? "border-cyan-400 bg-cyan-400/15 text-cyan-300"
                : "border-white/10 bg-white/5 text-slate-400 hover:bg-white/10"
            }`}
          >
            {focusMode ? "Focus Mode: ON" : "Focus Mode"}
          </button>
          <button
            onClick={submitSolution}
            className="btn-gradient text-sm !py-2 !px-5 rounded-xl font-bold"
          >
            Submit Solve
          </button>
        </div>
      </div>

      {/* Main Resizable Split Pane layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[550px]">
        
        {/* Left Column: File Explorer (hidden in focus mode) */}
        <AnimatePresence>
          {!focusMode && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              className="lg:col-span-2 glass-card-static p-4 border border-white/5 flex flex-col gap-4"
            >
              <h3 className="text-xs font-bold uppercase text-slate-500 tracking-widest flex items-center gap-1.5 border-b border-white/5 pb-2">
                <FolderOpen className="w-4 h-4 text-indigo-400" />
                <span>Explorer</span>
              </h3>
              
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 px-2 py-1 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <span>src / microservice</span>
                </div>
                {Object.keys(MOCK_FILES).map((fileName) => {
                  const isActive = activeFile === fileName;
                  return (
                    <button
                      key={fileName}
                      onClick={() => selectFile(fileName)}
                      className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                        isActive
                          ? "bg-indigo-500/10 text-cyan-400 border-l border-cyan-400"
                          : "text-slate-400 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <FileCode className="w-4 h-4 shrink-0" />
                      <span className="truncate">{fileName}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Center Panel: Editor & Terminal */}
        <div className={focusMode ? "lg:col-span-9 space-y-6" : "lg:col-span-7 space-y-6"}>
          
          {/* Monaco Frame */}
          <div className="glass-card-static border border-white/5 rounded-2xl overflow-hidden shadow-2xl flex flex-col bg-[#020512]">
            {/* Tab header */}
            <div className="h-10 bg-black/40 border-b border-white/5 px-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500/30" />
                <span className="w-3 h-3 rounded-full bg-yellow-500/30" />
                <span className="w-3 h-3 rounded-full bg-green-500/30" />
                <span className="text-xs text-indigo-400 font-bold ml-2">{activeFile}</span>
              </div>
              <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest bg-white/5 px-2 py-0.5 rounded">
                {MOCK_FILES[activeFile].language}
              </span>
            </div>

            {/* Monaco Canvas */}
            <div className="h-[380px] w-full pt-2">
              <Editor
                height="100%"
                theme="vs-dark"
                language={MOCK_FILES[activeFile].language}
                value={code}
                onChange={handleEditorChange}
                loading={
                  <div className="h-full w-full flex items-center justify-center text-slate-500 text-xs">
                    <Cpu className="w-6 h-6 animate-spin text-cyan-400 mr-2" /> Loading Editor Core...
                  </div>
                }
                options={{
                  minimap: { enabled: true },
                  fontSize: 13,
                  lineNumbers: "on",
                  roundedSelection: true,
                  scrollBeyondLastLine: false,
                  cursorBlinking: "smooth",
                  cursorSmoothCaretAnimation: "on",
                  padding: { top: 8, bottom: 8 },
                }}
              />
            </div>
          </div>

          {/* Bottom Terminal Output */}
          <div className="glass-card-static border border-white/5 bg-black/80 rounded-2xl p-4 font-mono text-xs flex flex-col gap-2">
            <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-1">
              <span className="font-bold text-slate-400 flex items-center gap-1.5">
                <Terminal className="w-4.5 h-4.5 text-cyan-400" />
                <span>Simulated Cloud Shell</span>
              </span>
              {isCompiling && (
                <span className="text-[10px] text-cyan-400 font-bold animate-pulse flex items-center gap-1">
                  <Cpu className="w-3.5 h-3.5 animate-spin" /> Compiling...
                </span>
              )}
            </div>

            <div className="h-[120px] overflow-y-auto space-y-1.5">
              {terminalLogs.map((log, idx) => (
                <p key={idx} className="text-slate-300 whitespace-pre-wrap">{log}</p>
              ))}
            </div>

            <form onSubmit={runTerminalCommand} className="flex items-center gap-2 border-t border-white/5 pt-2">
              <span className="text-cyan-400 font-bold select-none">cm-sandbox$</span>
              <input
                type="text"
                value={terminalInput}
                onChange={(e) => setTerminalInput(e.target.value)}
                placeholder="type command..."
                className="flex-1 bg-transparent outline-none border-none text-white text-xs"
              />
            </form>
          </div>

        </div>

        {/* Right Panel: AI Copilot Suggestions & Stats */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* AI Advisor Panel */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card-static p-5 border border-white/5 bg-[#0b0f24]/30 space-y-4"
          >
            <h3 className="text-xs font-bold uppercase text-slate-400 tracking-widest flex items-center gap-1.5 border-b border-white/5 pb-2">
              <Sparkles className="w-4.5 h-4.5 text-amber-400" />
              <span>AI suggestions</span>
            </h3>
            
            <div className="space-y-3">
              {aiSuggestions.map((sug, i) => (
                <div key={i} className="text-xs text-slate-300 leading-relaxed p-3 rounded-xl bg-white/5 border border-white/5">
                  {sug}
                </div>
              ))}
            </div>
            
            <button
              onClick={() => {
                setAiSuggestions([
                  ...aiSuggestions,
                  "💡 Add keep-alive headers inside Express configurations to handle persistent user connections.",
                  "🚀 Enable express compression package to shrink payload sizes."
                ]);
                addXP(25, "Consulted AI Playground Mentor");
              }}
              className="w-full text-center py-2.5 rounded-xl border border-white/5 bg-white/5 text-xs font-bold hover:bg-white/10 text-cyan-400 transition-all flex items-center justify-center gap-1"
            >
              Analyze Active Document
            </button>
          </motion.div>

          {/* Code Stats */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card-static p-5 border border-white/5 space-y-4"
          >
            <h3 className="text-xs font-bold uppercase text-slate-400 tracking-widest flex items-center gap-1.5 border-b border-white/5 pb-2">
              <Cpu className="w-4.5 h-4.5 text-indigo-400" />
              <span>Metrics & Stats</span>
            </h3>
            
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-3 bg-white/5 rounded-xl">
                <p className="text-xl font-bold text-white">{code.split("\n").length}</p>
                <p className="text-[10px] text-slate-500 font-bold uppercase">Lines</p>
              </div>
              <div className="p-3 bg-white/5 rounded-xl">
                <p className="text-xl font-bold text-white">{code.length}</p>
                <p className="text-[10px] text-slate-500 font-bold uppercase">Characters</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs border-t border-white/5 pt-4">
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Complexity Rank</span>
                <span className="text-emerald-400 font-bold">O(N) - Linear</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Fault Tolerance</span>
                <span className="text-amber-500 font-bold">Medium Risk</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Difficulty level</span>
                <span className="text-indigo-400 font-bold">Medium Case</span>
              </div>
            </div>
          </motion.div>

        </div>

      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showSubmitModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 z-50 backdrop-blur-sm"
              onClick={() => setShowSubmitModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 m-auto max-w-md h-fit z-50 glass-card-static p-6 border border-white/10 rounded-3xl shadow-2xl space-y-6"
            >
              <div className="text-center space-y-3">
                <div className="w-12 h-12 bg-indigo-500/20 rounded-full flex items-center justify-center mx-auto border border-indigo-500/30">
                  <Award className="w-6 h-6 text-indigo-400 animate-pulse" />
                </div>
                <h3 className="text-xl font-extrabold text-white">Solve confirmation</h3>
                <p className="text-slate-400 text-xs leading-relaxed">
                  Are you ready to submit your playground solution? AI verification will compile, run test assertions, and credit your profile stats.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setShowSubmitModal(false)}
                  className="py-3 rounded-xl bg-white/5 text-slate-300 font-bold text-sm border border-white/5 hover:bg-white/10 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmSubmit}
                  className="py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-white font-bold text-sm shadow-md hover:shadow-indigo-500/30 transition-all"
                >
                  Confirm +150 XP
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      
    </div>
  );
}

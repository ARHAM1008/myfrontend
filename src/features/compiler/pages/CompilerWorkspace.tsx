"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { OnMount } from "@monaco-editor/react";
import { motion } from "framer-motion";
import {
  Bot,
  Braces,
  Bug,
  ChevronDown,
  Clipboard,
  Copy,
  Download,
  Eraser,
  FileCode2,
  Maximize2,
  Play,
  RefreshCw,
  Save,
  Search,
  Sparkles,
  Terminal,
  Trash2,
  Wand2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { compilerService } from "../services/compilerService";
import type { AiCompilerAction, CompilerLanguage, CompilerSubmission, CompilerTheme, RunResult, SavedCode } from "../types";
import { fileExtensions, languageLabels, monacoLanguages, starterTemplates, supportedLanguages } from "../utils/templates";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-sm font-bold text-slate-400">Loading editor...</div>,
});

const aiActions: Array<{ action: AiCompilerAction; label: string; icon: LucideIcon }> = [
  { action: "explain", label: "Explain", icon: Sparkles },
  { action: "review", label: "Review", icon: Bot },
  { action: "bugs", label: "Bugs", icon: Bug },
  { action: "optimize", label: "Optimize", icon: Wand2 },
  { action: "comments", label: "Comments", icon: Braces },
  { action: "complexity", label: "Complexity", icon: RefreshCw },
];

const initialResult: RunResult = {
  stdout: "",
  stderr: "",
  execution_time: 0,
  memory: null,
  exit_code: null,
  status: "idle",
};

export default function CompilerWorkspace() {
  const [language, setLanguage] = useState<CompilerLanguage>("python");
  const [code, setCode] = useState(starterTemplates.python);
  const [stdin, setStdin] = useState("");
  const [result, setResult] = useState<RunResult>(initialResult);
  const [theme, setTheme] = useState<CompilerTheme>("dark");
  const [fontSize, setFontSize] = useState(14);
  const [tabSize, setTabSize] = useState(4);
  const [wordWrap, setWordWrap] = useState(true);
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState<AiCompilerAction | null>(null);
  const [aiResult, setAiResult] = useState("Choose an AI action to inspect the current file.");
  const [history, setHistory] = useState<CompilerSubmission[]>([]);
  const [saved, setSaved] = useState<SavedCode[]>([]);
  const [historySearch, setHistorySearch] = useState("");
  const [historyFilter, setHistoryFilter] = useState("");
  const [activeSnippetId, setActiveSnippetId] = useState<number | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [outputCollapsed, setOutputCollapsed] = useState(false);
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);

  const statusTone = result.status === "success" ? "bg-emerald-400/15 text-emerald-300 border-emerald-300/20" : result.status === "idle" ? "bg-slate-400/10 text-slate-300 border-white/10" : "bg-rose-400/15 text-rose-300 border-rose-300/20";
  const outputText = result.stderr || result.stdout || "Run code to see output here.";

  useEffect(() => {
    const savedState = window.localStorage.getItem("codementor.compiler.state");
    const savedInput = window.localStorage.getItem("codementor.compiler.stdin");
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState) as { language?: CompilerLanguage; code?: string; theme?: CompilerTheme; fontSize?: number; tabSize?: number; wordWrap?: boolean };
        if (parsed.language && supportedLanguages.includes(parsed.language)) setLanguage(parsed.language);
        if (parsed.code) setCode(parsed.code);
        if (parsed.theme) setTheme(parsed.theme);
        if (parsed.fontSize) setFontSize(parsed.fontSize);
        if (parsed.tabSize) setTabSize(parsed.tabSize);
        if (typeof parsed.wordWrap === "boolean") setWordWrap(parsed.wordWrap);
      } catch {
        window.localStorage.removeItem("codementor.compiler.state");
      }
    }
    if (savedInput) setStdin(savedInput);
    void refreshLists();
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      window.localStorage.setItem("codementor.compiler.state", JSON.stringify({ language, code, theme, fontSize, tabSize, wordWrap }));
    }, 400);
    return () => window.clearTimeout(id);
  }, [language, code, theme, fontSize, tabSize, wordWrap]);

  useEffect(() => {
    window.localStorage.setItem("codementor.compiler.stdin", stdin);
  }, [stdin]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        void runCode();
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void saveCurrent();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const refreshLists = useCallback(async () => {
    const [historyData, savedData] = await Promise.all([
      compilerService.getHistory({ page: 1, page_size: 12 }).catch(() => ({ submissions: [], total: 0, page: 1, page_size: 12 })),
      compilerService.getSaved().catch(() => []),
    ]);
    setHistory(historyData.submissions);
    setSaved(savedData);
  }, []);

  const filteredHistory = useMemo(() => {
    const query = historySearch.trim().toLowerCase();
    return history.filter((item) => {
      const matchesLanguage = historyFilter ? item.language === historyFilter : true;
      const matchesSearch = query ? `${item.code} ${item.stdout} ${item.stderr}`.toLowerCase().includes(query) : true;
      return matchesLanguage && matchesSearch;
    });
  }, [history, historyFilter, historySearch]);

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => void runCode());
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => void saveCurrent());
  };

  const runCode = async () => {
    setRunning(true);
    setResult({ ...initialResult, status: "running" });
    try {
      const data = await compilerService.run(language, code, stdin);
      setResult(data);
      await refreshLists();
    } catch (error) {
      setResult({
        stdout: "",
        stderr: getErrorMessage(error),
        execution_time: 0,
        memory: null,
        exit_code: null,
        status: "network_error",
      });
    } finally {
      setRunning(false);
    }
  };

  const saveCurrent = async () => {
    setSaving(true);
    try {
      const existing = activeSnippetId ? saved.find((snippet) => snippet.id === activeSnippetId) : null;
      if (existing) {
        await compilerService.updateSnippet(existing.id, { code, language, title: existing.title });
      } else {
        const title = `${languageLabels[language]} snippet ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
        const snippet = await compilerService.saveSnippet({ title, language, code });
        setActiveSnippetId(snippet.id);
      }
      await refreshLists();
    } finally {
      setSaving(false);
    }
  };

  const askAi = async (action: AiCompilerAction) => {
    setAiLoading(action);
    setAiResult("Thinking...");
    try {
      setAiResult(await compilerService.askAi(action, language, code));
    } catch (error) {
      setAiResult(getErrorMessage(error));
    } finally {
      setAiLoading(null);
    }
  };

  const changeLanguage = (nextLanguage: CompilerLanguage) => {
    if (code === starterTemplates[language] || window.confirm("Replace the current editor with the starter template for this language?")) {
      setCode(starterTemplates[nextLanguage]);
      setActiveSnippetId(null);
    }
    setLanguage(nextLanguage);
  };

  const loadSnippet = (snippet: SavedCode) => {
    setLanguage(snippet.language);
    setCode(snippet.code);
    setActiveSnippetId(snippet.id);
  };

  const loadSubmission = (submission: CompilerSubmission) => {
    setLanguage(submission.language);
    setCode(submission.code);
    setStdin(submission.stdin);
    setResult(submission);
  };

  const downloadCode = () => {
    const blob = new Blob([code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `codementor-main.${fileExtensions[language]}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const formatDocument = () => {
    editorRef.current?.getAction("editor.action.formatDocument")?.run();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={isFullscreen ? "fixed inset-0 z-50 overflow-auto bg-[#050816] p-4" : "space-y-4 pb-8"}
    >
      <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.045] p-4 shadow-2xl shadow-black/20 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-cyan-300">
            <FileCode2 className="h-4 w-4" />
            Online Compiler
          </p>
          <h1 className="mt-1 truncate text-2xl font-black text-white md:text-3xl">Code, run, save, and review</h1>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <Select value={language} onChange={(value) => changeLanguage(value as CompilerLanguage)} label="Language">
            {supportedLanguages.map((item) => <option key={item} value={item}>{languageLabels[item]}</option>)}
          </Select>
          <Select value={theme} onChange={(value) => setTheme(value as CompilerTheme)} label="Theme">
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </Select>
          <Select value={String(fontSize)} onChange={(value) => setFontSize(Number(value))} label="Font">
            {[12, 14, 16, 18, 20].map((size) => <option key={size} value={size}>{size}px</option>)}
          </Select>
          <Select value={String(tabSize)} onChange={(value) => setTabSize(Number(value))} label="Tabs">
            {[2, 4, 8].map((size) => <option key={size} value={size}>{size}</option>)}
          </Select>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto rounded-2xl border border-white/10 bg-[#080b18]/90 p-2">
        <IconButton label={running ? "Running" : "Run"} icon={Play} onClick={runCode} disabled={running} primary />
        <IconButton label={saving ? "Saving" : "Save"} icon={Save} onClick={saveCurrent} disabled={saving} />
        <IconButton label="Format" icon={Wand2} onClick={formatDocument} />
        <IconButton label="Download" icon={Download} onClick={downloadCode} />
        <IconButton label="Copy" icon={Copy} onClick={() => void navigator.clipboard.writeText(code)} />
        <IconButton label="Reset" icon={Eraser} onClick={() => setCode(starterTemplates[language])} />
        <IconButton label="Fullscreen" icon={Maximize2} onClick={() => setIsFullscreen((value) => !value)} />
        <label className="flex h-10 shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-xs font-bold text-slate-300">
          <input type="checkbox" checked={wordWrap} onChange={(event) => setWordWrap(event.target.checked)} />
          Wrap
        </label>
      </div>

      <div className="grid min-h-[680px] grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="grid min-h-[620px] grid-cols-1 gap-4 lg:grid-cols-[minmax(420px,1fr)_minmax(320px,42%)]">
          <section className="flex min-h-[520px] resize-x flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#050816] shadow-2xl shadow-black/30">
            <PanelHeader icon={FileCode2} title={`main.${fileExtensions[language]}`} detail={languageLabels[language]} />
            <div className="min-h-0 flex-1">
              <MonacoEditor
                height="100%"
                theme={theme === "dark" ? "vs-dark" : "light"}
                language={monacoLanguages[language]}
                value={code}
                onChange={(value) => setCode(value ?? "")}
                onMount={handleEditorMount}
                options={{
                  fontSize,
                  tabSize,
                  minimap: { enabled: true },
                  lineNumbers: "on",
                  wordWrap: wordWrap ? "on" : "off",
                  folding: true,
                  bracketPairColorization: { enabled: true },
                  autoIndent: "full",
                  formatOnPaste: true,
                  formatOnType: true,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  suggestOnTriggerCharacters: true,
                  quickSuggestions: true,
                }}
              />
            </div>
          </section>

          <section className="flex min-h-[520px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#070a15] shadow-2xl shadow-black/25">
            <PanelHeader icon={Terminal} title="Output" detail={result.status}>
              <button onClick={() => setOutputCollapsed((value) => !value)} className="lg:hidden">
                <ChevronDown className="h-5 w-5" />
              </button>
            </PanelHeader>
            {!outputCollapsed && (
              <div className="flex min-h-0 flex-1 flex-col">
                <div className="grid grid-cols-2 gap-2 border-b border-white/10 p-3 text-xs sm:grid-cols-4">
                  <Metric label="Status" value={result.status} className={statusTone} />
                  <Metric label="Time" value={`${result.execution_time}s`} />
                  <Metric label="Memory" value={result.memory ? `${result.memory} KB` : "N/A"} />
                  <Metric label="Exit" value={result.exit_code ?? "N/A"} />
                </div>
                <pre className="min-h-0 flex-1 overflow-auto whitespace-pre-wrap p-4 font-mono text-sm leading-6 text-slate-200">{outputText}</pre>
                <div className="flex gap-2 border-t border-white/10 p-3">
                  <IconButton label="Copy Output" icon={Clipboard} onClick={() => void navigator.clipboard.writeText(outputText)} />
                  <IconButton label="Clear" icon={Trash2} onClick={() => setResult(initialResult)} />
                </div>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.045] lg:col-span-2">
            <PanelHeader icon={Terminal} title="Input" detail="stdin" />
            <textarea
              value={stdin}
              onChange={(event) => setStdin(event.target.value)}
              className="min-h-28 w-full resize-y bg-transparent p-4 font-mono text-sm text-white outline-none placeholder:text-slate-600"
              placeholder="Input passed to stdin..."
            />
          </section>
        </div>

        <aside className="grid gap-4 xl:grid-rows-[auto_auto_minmax(0,1fr)]">
          <section className="rounded-2xl border border-white/10 bg-white/[0.045] p-3">
            <PanelHeader icon={Sparkles} title="AI Review" detail={aiLoading ? "working" : "ready"} />
            <div className="grid grid-cols-2 gap-2 p-2">
              {aiActions.map((item) => <IconButton key={item.action} label={item.label} icon={item.icon} onClick={() => askAi(item.action)} disabled={aiLoading !== null} />)}
            </div>
            <div className="mt-2 max-h-72 overflow-auto rounded-xl border border-white/10 bg-black/25 p-4 text-sm leading-6 text-slate-300 whitespace-pre-wrap">{aiResult}</div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.045] p-3">
            <PanelHeader icon={Save} title="Saved Code" detail={`${saved.length} snippets`} />
            <div className="max-h-56 space-y-2 overflow-auto p-2">
              {saved.length === 0 && <EmptyLine text="No saved snippets yet." />}
              {saved.map((snippet) => (
                <div key={snippet.id} className="rounded-xl border border-white/10 bg-white/[0.035] p-3">
                  <button onClick={() => loadSnippet(snippet)} className="w-full text-left">
                    <p className="truncate text-sm font-black text-white">{snippet.title}</p>
                    <p className="mt-1 text-xs text-slate-500">{languageLabels[snippet.language]}</p>
                  </button>
                  <div className="mt-3 flex gap-2">
                    <button className="text-xs font-bold text-cyan-300" onClick={() => compilerService.duplicateSnippet(snippet.id).then(refreshLists)}>Duplicate</button>
                    <button className="text-xs font-bold text-rose-300" onClick={() => compilerService.deleteSnippet(snippet.id).then(refreshLists)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="min-h-0 rounded-2xl border border-white/10 bg-white/[0.045] p-3">
            <PanelHeader icon={Search} title="History" detail={`${filteredHistory.length} runs`} />
            <div className="grid grid-cols-1 gap-2 p-2 sm:grid-cols-[1fr_140px]">
              <input value={historySearch} onChange={(event) => setHistorySearch(event.target.value)} className="input-field !py-2 text-sm" placeholder="Search runs" />
              <select value={historyFilter} onChange={(event) => setHistoryFilter(event.target.value)} className="input-field !py-2 text-sm">
                <option value="">All</option>
                {supportedLanguages.map((item) => <option key={item} value={item}>{languageLabels[item]}</option>)}
              </select>
            </div>
            <div className="max-h-[420px] space-y-2 overflow-auto p-2">
              {filteredHistory.length === 0 && <EmptyLine text="No matching runs." />}
              {filteredHistory.map((item) => (
                <div key={item.id} className="rounded-xl border border-white/10 bg-white/[0.035] p-3">
                  <button onClick={() => loadSubmission(item)} className="w-full text-left">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-black text-white">{languageLabels[item.language]}</span>
                      <span className={`rounded-lg border px-2 py-1 text-[10px] font-black ${item.status === "success" ? "border-emerald-300/20 bg-emerald-300/10 text-emerald-300" : "border-rose-300/20 bg-rose-300/10 text-rose-300"}`}>{item.status}</span>
                    </div>
                    <p className="mt-2 line-clamp-2 font-mono text-xs text-slate-500">{item.code}</p>
                  </button>
                  <button className="mt-3 text-xs font-bold text-rose-300" onClick={() => compilerService.deleteHistory(item.id).then(refreshLists)}>Delete</button>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </motion.div>
  );
}

function IconButton({ label, icon: Icon, onClick, disabled, primary }: { label: string; icon: LucideIcon; onClick: () => void; disabled?: boolean; primary?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl px-3 text-xs font-black transition disabled:cursor-not-allowed disabled:opacity-55 ${primary ? "bg-gradient-to-r from-cyan-400 to-indigo-500 text-white shadow-lg shadow-cyan-500/20 hover:scale-[1.02]" : "border border-white/10 bg-white/[0.045] text-slate-300 hover:border-cyan-300/30 hover:text-white"}`}
      title={label}
    >
      <Icon className="h-4 w-4" />
      <span>{label}</span>
    </button>
  );
}

function Select({ value, onChange, label, children }: { value: string; onChange: (value: string) => void; label: string; children: React.ReactNode }) {
  return (
    <label className="flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2 text-xs font-bold text-slate-400">
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)} className="bg-transparent text-sm font-black text-white outline-none">
        {children}
      </select>
    </label>
  );
}

function PanelHeader({ icon: Icon, title, detail, children }: { icon: LucideIcon; title: string; detail: string; children?: React.ReactNode }) {
  return (
    <div className="flex h-12 items-center justify-between gap-3 border-b border-white/10 px-4">
      <div className="flex min-w-0 items-center gap-2">
        <Icon className="h-4 w-4 shrink-0 text-cyan-300" />
        <p className="truncate text-sm font-black text-white">{title}</p>
      </div>
      <div className="flex items-center gap-2">
        <span className="rounded-lg border border-white/10 bg-white/[0.045] px-2 py-1 text-[10px] font-black uppercase text-slate-400">{detail}</span>
        {children}
      </div>
    </div>
  );
}

function Metric({ label, value, className = "border-white/10 bg-white/[0.04] text-slate-300" }: { label: string; value: string | number; className?: string }) {
  return (
    <div className={`rounded-xl border p-2 ${className}`}>
      <p className="text-[10px] font-black uppercase text-slate-500">{label}</p>
      <p className="mt-1 truncate text-sm font-black">{value}</p>
    </div>
  );
}

function EmptyLine({ text }: { text: string }) {
  return <p className="rounded-xl border border-dashed border-white/10 p-4 text-center text-sm text-slate-500">{text}</p>;
}

function getErrorMessage(error: unknown) {
  if (typeof error === "object" && error !== null && "response" in error) {
    const maybeAxios = error as { response?: { data?: { detail?: string } } };
    return maybeAxios.response?.data?.detail ?? "Request failed. Please try again.";
  }
  return error instanceof Error ? error.message : "Request failed. Please try again.";
}



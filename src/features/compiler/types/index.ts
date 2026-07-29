export type CompilerLanguage = "python" | "c" | "cpp" | "java" | "javascript";
export type CompilerTheme = "dark" | "light";
export type AiCompilerAction = "explain" | "review" | "bugs" | "optimize" | "comments" | "complexity";

export type RunResult = {
  stdout: string;
  stderr: string;
  execution_time: number;
  memory: number | null;
  exit_code: number | null;
  status: string;
};

export type CompilerSubmission = RunResult & {
  id: number;
  language: CompilerLanguage;
  code: string;
  stdin: string;
  created_at: string;
};

export type SavedCode = {
  id: number;
  title: string;
  language: CompilerLanguage;
  code: string;
  created_at: string;
  updated_at: string;
};


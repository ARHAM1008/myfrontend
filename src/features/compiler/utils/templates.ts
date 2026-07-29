import type { CompilerLanguage } from "../types";

export const languageLabels: Record<CompilerLanguage, string> = {
  python: "Python",
  c: "C",
  cpp: "C++",
  java: "Java",
  javascript: "JavaScript",
};

export const monacoLanguages: Record<CompilerLanguage, string> = {
  python: "python",
  c: "c",
  cpp: "cpp",
  java: "java",
  javascript: "javascript",
};

export const fileExtensions: Record<CompilerLanguage, string> = {
  python: "py",
  c: "c",
  cpp: "cpp",
  java: "java",
  javascript: "js",
};

export const starterTemplates: Record<CompilerLanguage, string> = {
  python: `print("Hello CodeMentor")\n`,
  c: `#include <stdio.h>\n\nint main(void)\n{\n    printf("Hello CodeMentor\\n");\n    return 0;\n}\n`,
  cpp: `#include <iostream>\n\nusing namespace std;\n\nint main()\n{\n    cout << "Hello";\n    return 0;\n}\n`,
  java: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello CodeMentor");\n    }\n}\n`,
  javascript: `console.log("Hello CodeMentor");\n`,
};

export const supportedLanguages = Object.keys(languageLabels) as CompilerLanguage[];


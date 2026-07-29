import api from "@/services/api";
import type { AiCompilerAction, CompilerLanguage, CompilerSubmission, RunResult, SavedCode } from "../types";

export const compilerService = {
  async run(language: CompilerLanguage, code: string, stdin: string) {
    const { data } = await api.post<RunResult>("/compiler/run", { language, code, stdin });
    return data;
  },

  async getHistory(params: { page?: number; page_size?: number; search?: string; language?: string }) {
    const { data } = await api.get<{ submissions: CompilerSubmission[]; total: number; page: number; page_size: number }>("/compiler/history", { params });
    return data;
  },

  async deleteHistory(id: number) {
    await api.delete(`/compiler/history/${id}`);
  },

  async getSaved() {
    const { data } = await api.get<{ snippets: SavedCode[] }>("/compiler/saved");
    return data.snippets;
  },

  async saveSnippet(payload: { title: string; language: CompilerLanguage; code: string }) {
    const { data } = await api.post<SavedCode>("/compiler/saved", payload);
    return data;
  },

  async updateSnippet(id: number, payload: Partial<{ title: string; language: CompilerLanguage; code: string }>) {
    const { data } = await api.patch<SavedCode>(`/compiler/saved/${id}`, payload);
    return data;
  },

  async duplicateSnippet(id: number) {
    const { data } = await api.post<SavedCode>(`/compiler/saved/${id}/duplicate`);
    return data;
  },

  async deleteSnippet(id: number) {
    await api.delete(`/compiler/saved/${id}`);
  },

  async askAi(action: AiCompilerAction, language: CompilerLanguage, code: string) {
    const { data } = await api.post<{ result: string }>("/compiler/ai", { action, language, code });
    return data.result;
  },
};


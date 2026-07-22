import api from "./api";
import type { Challenge, ChallengeListResponse } from "@/types";

export const challengeService = {
  async getAll(params?: {
    difficulty?: string;
    category?: string;
    search?: string;
    skip?: number;
    limit?: number;
  }): Promise<ChallengeListResponse> {
    const { data } = await api.get<ChallengeListResponse>("/challenges", { params });
    return data;
  },

  async getById(id: number): Promise<Challenge> {
    const { data } = await api.get<Challenge>(`/challenges/${id}`);
    return data;
  },
};

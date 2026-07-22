import api from "./api";
import type { InterviewSubmission, InterviewDetail, FollowUpResponse } from "@/types";

export const interviewService = {
  async submit(data: InterviewSubmission): Promise<InterviewDetail> {
    const { data: result } = await api.post<InterviewDetail>("/interviews", data);
    return result;
  },

  async getHistory(): Promise<{ interviews: InterviewDetail[]; total: number }> {
    const { data } = await api.get("/interviews/history");
    return data;
  },

  async getById(id: number): Promise<InterviewDetail> {
    const { data } = await api.get<InterviewDetail>(`/interviews/${id}`);
    return data;
  },

  async askFollowUp(interviewId: number, question: string): Promise<FollowUpResponse> {
    const { data } = await api.post<FollowUpResponse>("/ai/follow-up", {
      interview_id: interviewId,
      question,
    });
    return data;
  },
};

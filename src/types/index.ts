// ─── User Types ─────────────────────────────────────────────
export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  bio: string;
  avatar_url: string;
  skill_level: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token?: string;
  token_type: string;
  user: User;
}

// ─── Challenge Types ────────────────────────────────────────
export interface Challenge {
  id: number;
  title: string;
  slug: string;
  difficulty: string;
  category: string;
  description: string;
  requirements: string;
  functional_requirements: string;
  non_functional_requirements: string;
  expected_scale: string;
  constraints: string;
  estimated_time: number;
  tags: string[];
  icon: string;
  is_active: number;
  created_at: string;
}

export interface ChallengeListResponse {
  challenges: Challenge[];
  total: number;
}

// ─── Interview Types ────────────────────────────────────────
export interface InterviewSubmission {
  challenge_id: number;
  database_choice: string;
  cache_choice: string;
  auth_choice: string;
  architecture_choice: string;
  communication_choice: string;
  storage_choice: string;
  queue_choice: string;
  monitoring_choice: string;
  architecture_explanation: string;
  api_design: string;
  scaling_strategy: string;
  database_design: string;
  failure_handling: string;
  security_design: string;
  cost_optimization: string;
}

export interface Score {
  architecture_score: number;
  database_score: number;
  scalability_score: number;
  availability_score: number;
  consistency_score: number;
  security_score: number;
  api_design_score: number;
  cost_score: number;
  monitoring_score: number;
  overall_score: number;
}

export interface Feedback {
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  follow_up_questions: string[];
  overall_feedback: string;
  architecture_feedback: string;
  database_feedback: string;
  scalability_feedback: string;
  security_feedback: string;
}

export interface InterviewAnswer {
  database_choice: string;
  cache_choice: string;
  auth_choice: string;
  architecture_choice: string;
  communication_choice: string;
  storage_choice: string;
  queue_choice: string;
  monitoring_choice: string;
  architecture_explanation: string;
  api_design: string;
  scaling_strategy: string;
  database_design: string;
  failure_handling: string;
  security_design: string;
  cost_optimization: string;
}

export interface InterviewDetail {
  id: number;
  challenge_id: number;
  challenge_title: string;
  challenge_difficulty: string;
  status: string;
  started_at: string;
  completed_at: string | null;
  answer: InterviewAnswer | null;
  score: Score | null;
  feedback: Feedback | null;
}

// ─── Analytics Types ────────────────────────────────────────
export interface DashboardStats {
  total_interviews: number;
  average_score: number;
  current_level: string;
  completed_challenges: number;
  total_challenges: number;
}

export interface SkillScore {
  category: string;
  score: number;
}

export interface RecentInterview {
  id: number;
  challenge_title: string;
  difficulty: string;
  overall_score: number;
  completed_at: string | null;
}

export interface WeeklyActivity {
  day: string;
  count: number;
}

export interface DashboardData {
  stats: DashboardStats;
  skill_scores: SkillScore[];
  recent_interviews: RecentInterview[];
  weekly_activity: WeeklyActivity[];
  score_history: { score: number; date: string; index: number }[];
}

export interface LeaderboardEntry {
  rank: number;
  user_name: string;
  average_score: number;
  total_interviews: number;
  level: string;
}

// ─── Follow-up Types ────────────────────────────────────────
export interface FollowUpResponse {
  response: string;
  hints: string[];
  key_concepts: string[];
}

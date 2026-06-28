export interface User {
  id: number;
  username: string;
  email: string;
  avatar: string | null;
  points: number;
  created_at: string;
}

export interface Question {
  id: number;
  title: string;
  content: string;
  tags: string[];
  author_id: number;
  username: string;
  avatar: string | null;
  views: number;
  answers_count: number;
  votes: number;
  is_solved: boolean;
  created_at: string;
  updated_at: string;
}

export interface Answer {
  id: number;
  content: string;
  question_id: number;
  author_id: number;
  username: string;
  avatar: string | null;
  votes: number;
  is_accepted: boolean;
  created_at: string;
  updated_at: string;
}

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  pages: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
}

export interface CreateQuestionData {
  title: string;
  content: string;
  tags: string[];
}

export interface CreateAnswerData {
  content: string;
  questionId: number;
}

export interface VoteData {
  targetType: 'question' | 'answer';
  targetId: number;
}

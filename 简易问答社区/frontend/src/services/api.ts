import axios, { AxiosInstance } from 'axios';
import { User, Question, Answer, Pagination, ApiResponse, LoginData, RegisterData, CreateQuestionData, CreateAnswerData, VoteData } from '../types';

const api: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: async (data: LoginData): Promise<ApiResponse<{ user: User; token: string }>> => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },

  register: async (data: RegisterData): Promise<ApiResponse<{ user: User; token: string }>> => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  getMe: async (): Promise<ApiResponse<User>> => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

export const questionApi = {
  getAll: async (params: {
    page?: number;
    pageSize?: number;
    sort?: string;
    tag?: string;
    search?: string;
  }): Promise<ApiResponse<{ questions: Question[]; pagination: Pagination }>> => {
    const response = await api.get('/questions', { params });
    return response.data;
  },

  getById: async (id: number): Promise<ApiResponse<Question>> => {
    const response = await api.get(`/questions/${id}`);
    return response.data;
  },

  create: async (data: CreateQuestionData): Promise<ApiResponse<{ id: number }>> => {
    const response = await api.post('/questions', data);
    return response.data;
  },

  update: async (id: number, data: CreateQuestionData): Promise<ApiResponse> => {
    const response = await api.put(`/questions/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse> => {
    const response = await api.delete(`/questions/${id}`);
    return response.data;
  },
};

export const answerApi = {
  create: async (data: CreateAnswerData): Promise<ApiResponse<{ id: number }>> => {
    const response = await api.post('/answers', data);
    return response.data;
  },

  getByQuestionId: async (questionId: number, sortBy?: string): Promise<ApiResponse<Answer[]>> => {
    const response = await api.get(`/answers/questions/${questionId}/answers`, { params: { sortBy } });
    return response.data;
  },

  update: async (id: number, content: string): Promise<ApiResponse> => {
    const response = await api.put(`/answers/${id}`, { content });
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse> => {
    const response = await api.delete(`/answers/${id}`);
    return response.data;
  },

  accept: async (id: number): Promise<ApiResponse> => {
    const response = await api.post(`/answers/${id}/accept`);
    return response.data;
  },
};

export const voteApi = {
  vote: async (data: VoteData): Promise<ApiResponse> => {
    const response = await api.post('/vote', data);
    return response.data;
  },

  unvote: async (data: VoteData): Promise<ApiResponse> => {
    const response = await api.delete('/vote', { data });
    return response.data;
  },

  getStatus: async (data: VoteData): Promise<ApiResponse<{ voted: boolean }>> => {
    const response = await api.get('/vote/status', { params: data });
    return response.data;
  },
};

export const userApi = {
  getProfile: async (): Promise<ApiResponse<User>> => {
    const response = await api.get('/user/profile');
    return response.data;
  },

  getQuestions: async (params: { page?: number; pageSize?: number }): Promise<ApiResponse<{ questions: Question[]; pagination: Pagination }>> => {
    const response = await api.get('/user/questions', { params });
    return response.data;
  },

  getAnswers: async (params: { page?: number; pageSize?: number }): Promise<ApiResponse<{ answers: Answer[]; pagination: Pagination }>> => {
    const response = await api.get('/user/answers', { params });
    return response.data;
  },
};

export default api;

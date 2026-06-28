import axios, { AxiosError } from 'axios';
import type { ApiResponse, User, Post, PostListResponse, Category } from '../types';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器 - 添加 token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器 - 处理错误
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiResponse>) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// 认证 API
export const authApi = {
  register: (data: { username: string; email: string; password: string }) =>
    api.post<ApiResponse<{ user: User; token: string }>>('/auth/register', data),

  login: (data: { username: string; password: string }) =>
    api.post<ApiResponse<{ user: User; token: string }>>('/auth/login', data),

  getCurrentUser: () =>
    api.get<ApiResponse<User>>('/auth/me')
};

// 文章 API
export const postApi = {
  getPosts: (params?: { page?: number; pageSize?: number; category?: number; keyword?: string }) =>
    api.get<ApiResponse<PostListResponse>>('/posts', { params }),

  getPost: (id: number) =>
    api.get<ApiResponse<Post>>(`/posts/${id}`),

  createPost: (data: { title: string; content: string; cover?: string; category_id?: number; tags?: string[] }) =>
    api.post<ApiResponse<Post>>('/posts', data),

  updatePost: (id: number, data: { title: string; content: string; cover?: string; category_id?: number; tags?: string[] }) =>
    api.put<ApiResponse<Post>>(`/posts/${id}`, data),

  deletePost: (id: number) =>
    api.delete<ApiResponse>(`/posts/${id}`),

  getMyPosts: (params?: { page?: number; pageSize?: number }) =>
    api.get<ApiResponse<Post[]>>('/posts/my', { params })
};

// 用户 API
export const userApi = {
  getProfile: () =>
    api.get<ApiResponse<User>>('/user/profile'),

  updateProfile: (data: { avatar?: string; bio?: string }) =>
    api.put<ApiResponse<User>>('/user/profile', data),

  changePassword: (data: { oldPassword: string; newPassword: string }) =>
    api.put<ApiResponse>('/user/password', data)
};

// 分类 API
export const categoryApi = {
  getCategories: () =>
    api.get<ApiResponse<Category[]>>('/categories')
};

export default api;

import { request } from './api';
import type { Post } from './api';

export interface PostInput {
  title: string;
  content: string;
}

export const writeApi = {
  createPost: (data: PostInput) => request<Post>('/posts', { method: 'POST', body: data }),
  updatePost: (id: string, data: PostInput) =>
    request<Post>(`/posts/${id}`, { method: 'PUT', body: data }),
  deletePost: (id: string) => request<void>(`/posts/${id}`, { method: 'DELETE' }),
  deleteComment: (id: string) => request<void>(`/comments/${id}`, { method: 'DELETE' }),
};

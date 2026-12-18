import { request } from './api';

export type Role = 'USER' | 'ADMIN';

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  role: Role;
  createdAt: string;
}

export const adminApi = {
  listUsers: () => request<AdminUser[]>('/admin/users'),
  setRole: (id: string, role: Role) =>
    request<AdminUser>(`/admin/users/${id}/role`, { method: 'PUT', body: { role } }),
  deleteUser: (id: string) => request<void>(`/admin/users/${id}`, { method: 'DELETE' }),
};

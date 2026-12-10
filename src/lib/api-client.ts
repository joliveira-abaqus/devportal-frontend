import axios from 'axios';
import type { Request, UserSummary } from '@/types';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

/** Lista os usuários da organização (usado no dropdown de delegação) */
export async function fetchUsers(): Promise<UserSummary[]> {
  const response = await apiClient.get('/users');
  const body = response.data;
  return Array.isArray(body) ? body : body.data ?? [];
}

/** Delega (ou remove a delegação, com `null`) uma solicitação */
export async function assignRequest(id: string, assigneeId: string | null): Promise<Request> {
  const response = await apiClient.patch(`/requests/${id}/assign`, { assigneeId });
  return response.data.data ?? response.data;
}

export default apiClient;

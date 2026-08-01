import axios from 'axios';
import { API_BASE_URL } from '../config/env';
import type { CmsContent, Collection, JournalPost, Product } from '../types/catalog';
import type { AuthUser } from '../context/AuthContext';
import type { Order, SiteSettings } from '../types/admin';

const normalizedBase = API_BASE_URL.replace(/\/+$/, '');

const api = axios.create({
  baseURL: normalizedBase || '/api',
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('zogone_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  // Axios treats urls starting with "/" as origin-absolute and drops baseURL.
  if (typeof config.url === 'string' && config.url.startsWith('/')) {
    config.url = config.url.replace(/^\/+/, '');
  }
  return config;
});

api.interceptors.response.use((response) => {
  const ct = String(response.headers['content-type'] || '');
  if (ct.includes('text/html')) {
    return Promise.reject(new Error('API unavailable'));
  }
  return response;
});

function asArray<T>(data: unknown): T[] {
  return Array.isArray(data) ? (data as T[]) : [];
}

export const catalogApi = {
  products: () =>
    api.get<Product[]>('/catalog/products').then((res) => ({
      ...res,
      data: asArray<Product>(res.data),
    })),
  product: (slug: string) => api.get<Product>(`/catalog/products/${slug}`),
  collections: () =>
    api.get<Collection[]>('/catalog/collections').then((res) => ({
      ...res,
      data: asArray<Collection>(res.data),
    })),
  currentDrop: () => api.get<Collection>('/catalog/drops/current'),
  journal: () =>
    api.get<JournalPost[]>('/catalog/journal').then((res) => ({
      ...res,
      data: asArray<JournalPost>(res.data),
    })),
  journalPost: (slug: string) => api.get<JournalPost>(`/catalog/journal/${slug}`),
  settings: () => api.get<SiteSettings>('/catalog/settings'),
  cms: () => api.get<CmsContent>('/catalog/cms'),
};

export const authApi = {
  adminLogin: (body: { email: string; password: string }) =>
    api.post<{ token: string; user: AuthUser }>('/auth/admin-login', body),
  me: () => api.get<{ user: AuthUser }>('/auth/me'),
  changePassword: (body: { currentPassword: string; newPassword: string }) =>
    api.post('/auth/change-password', body),
};

export const ordersApi = {
  create: (body: {
    email: string;
    name: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    notes?: string;
    items: Array<{
      productId: string;
      slug: string;
      qty: number;
      size: string;
      color: string;
    }>;
  }) => api.post<Order>('/orders', body),
  track: (orderId: string, email: string) =>
    api.get<Partial<Order>>('/orders/track', { params: { orderId, email } }),
};

export const contactApi = {
  submit: (body: { name: string; email: string; subject: string; message: string }) =>
    api.post<{ id: string; message: string }>('/contact', body),
};

export const healthApi = {
  check: () => api.get('/health'),
};

export default api;

import axios from 'axios';
import { API_BASE_URL } from '../config/env';
import type { Collection, JournalPost, Product } from '../types/catalog';
import type { AuthUser } from '../context/AuthContext';
import type { Order, SiteSettings } from '../types/admin';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('zogone_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const catalogApi = {
  products: () => api.get<Product[]>('/catalog/products'),
  product: (slug: string) => api.get<Product>(`/catalog/products/${slug}`),
  collections: () => api.get<Collection[]>('/catalog/collections'),
  currentDrop: () => api.get<Collection>('/catalog/drops/current'),
  journal: () => api.get<JournalPost[]>('/catalog/journal'),
  settings: () => api.get<SiteSettings>('/catalog/settings'),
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

export const healthApi = {
  check: () => api.get('/health'),
};

export default api;

import api from './client';
import type {
  AdminStats,
  Category,
  Collection,
  ContactMessage,
  ContactStatus,
  JournalPost,
  Order,
  Product,
  ReportSummary,
  SiteSettings,
} from '../types/admin';
import type { CmsContent } from '../types/catalog';
import { API_BASE_URL } from '../config/env';

export const adminApi = {
  stats: () => api.get<AdminStats>('/admin/stats'),

  products: () => api.get<Product[]>('/admin/products'),
  product: (id: string) => api.get<Product>(`/admin/products/${id}`),
  createProduct: (body: Record<string, unknown>) =>
    api.post<Product>('/admin/products', body),
  updateProduct: (id: string, body: Record<string, unknown>) =>
    api.put<Product>(`/admin/products/${id}`, body),
  deleteProduct: (id: string) => api.delete(`/admin/products/${id}`),

  categories: () => api.get<Category[]>('/admin/categories'),
  createCategory: (body: { name: string; slug?: string }) =>
    api.post<Category>('/admin/categories', body),
  updateCategory: (id: string, body: Partial<Category>) =>
    api.put<Category>(`/admin/categories/${id}`, body),
  deleteCategory: (id: string) => api.delete(`/admin/categories/${id}`),

  collections: () => api.get<Collection[]>('/admin/collections'),
  createCollection: (body: Partial<Collection>) =>
    api.post<Collection>('/admin/collections', body),
  updateCollection: (id: string, body: Partial<Collection>) =>
    api.put<Collection>(`/admin/collections/${id}`, body),
  deleteCollection: (id: string) => api.delete(`/admin/collections/${id}`),

  journal: () => api.get<JournalPost[]>('/admin/journal'),
  createJournal: (body: Partial<JournalPost>) =>
    api.post<JournalPost>('/admin/journal', body),
  updateJournal: (id: string, body: Partial<JournalPost>) =>
    api.put<JournalPost>(`/admin/journal/${id}`, body),
  deleteJournal: (id: string) => api.delete(`/admin/journal/${id}`),

  orders: (status?: string) =>
    api.get<Order[]>('/admin/orders', { params: status ? { status } : undefined }),
  order: (id: string) => api.get<Order>(`/admin/orders/${id}`),
  updateOrder: (id: string, body: Partial<Pick<Order, 'status' | 'notes' | 'tracking'>>) =>
    api.patch<Order>(`/admin/orders/${id}`, body),

  contacts: (params?: { status?: ContactStatus | 'all'; q?: string }) =>
    api.get<ContactMessage[]>('/admin/contacts', { params }),
  contact: (id: string) => api.get<ContactMessage>(`/admin/contacts/${id}`),
  updateContact: (
    id: string,
    body: Partial<Pick<ContactMessage, 'status' | 'notes'>>,
  ) => api.patch<ContactMessage>(`/admin/contacts/${id}`, body),
  deleteContact: (id: string) => api.delete(`/admin/contacts/${id}`),

  settings: () => api.get<SiteSettings>('/admin/settings'),
  updateSettings: (body: Partial<SiteSettings>) =>
    api.put<SiteSettings>('/admin/settings', body),

  cms: () => api.get<CmsContent>('/admin/cms'),
  updateCms: (body: Partial<CmsContent>) => api.put<CmsContent>('/admin/cms', body),

  reportSummary: () => api.get<ReportSummary>('/admin/reports/summary'),

  uploadImage: async (file: File) => {
    const form = new FormData();
    form.append('file', file);
    const { data } = await api.post<{ url: string; filename: string }>('/admin/uploads', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  downloadReport: async (kind: 'orders' | 'products' | 'contacts' | 'analytics') => {
    const base = (API_BASE_URL || '/api').replace(/\/+$/, '');
    const token = localStorage.getItem('zogone_token');
    const res = await fetch(`${base}/admin/reports/${kind}.xlsx`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Export failed' }));
      throw new Error(err.message || 'Export failed');
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zogone-${kind}-${Date.now()}.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
  },
};

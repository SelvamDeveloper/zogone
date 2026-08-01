import api from './client';
import type {
  AdminStats,
  Category,
  Collection,
  JournalPost,
  Order,
  Product,
  SiteSettings,
} from '../types/admin';

export const adminApi = {
  stats: () => api.get<AdminStats>('/admin/stats'),

  products: () => api.get<Product[]>('/admin/products'),
  product: (id: string) => api.get<Product>(`/admin/products/${id}`),
  createProduct: (body: Partial<Product> & { imageUrl?: string }) =>
    api.post<Product>('/admin/products', body),
  updateProduct: (id: string, body: Partial<Product> & { imageUrl?: string }) =>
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

  settings: () => api.get<SiteSettings>('/admin/settings'),
  updateSettings: (body: Partial<SiteSettings>) =>
    api.put<SiteSettings>('/admin/settings', body),
};

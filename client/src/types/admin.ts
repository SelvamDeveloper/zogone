import type { Collection, JournalPost, Product } from './catalog';

export type AdminStats = {
  products: number;
  inStock: number;
  categories: number;
  collections: number;
  journal: number;
  orders: number;
  ordersByStatus: Record<string, number>;
  revenue: number;
  currency: string;
};

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type OrderItem = {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  color: string;
  size: string;
  qty: number;
  lineTotal: number;
};

export type Order = {
  id: string;
  number: string;
  status: OrderStatus;
  email: string;
  name: string;
  phone: string;
  shipping: {
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
  notes: string;
  tracking?: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  count: number;
};

export type SiteSettings = {
  promoBar: string;
  newsletterHeading: string;
  newsletterText: string;
  contactEmail: string;
  contactPhone: string;
  storeNote: string;
};

export type { Collection, JournalPost, Product };

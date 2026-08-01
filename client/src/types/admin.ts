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
  contacts: number;
  contactsNew: number;
};

export type ContactStatus = 'new' | 'read' | 'archived';

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: ContactStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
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
  contactStore: string;
  contactHours: string;
  contactMapHint: string;
  notifyAdminEmail?: string;
  emailNotifyCustomerOrders?: boolean;
  emailNotifyAdminOrders?: boolean;
  emailNotifyStatusUpdates?: boolean;
  emailNotifyAdminContacts?: boolean;
  emailNotifyContactAutoReply?: boolean;
};

export type ReportSummary = {
  summary: {
    orders: number;
    activeOrders: number;
    revenue: number;
    averageOrderValue: number;
    products: number;
    inStock: number;
    contacts: number;
    contactsNew: number;
    journal: number;
    currency: string;
  };
  byStatus: Record<string, number>;
  topProducts: Array<{
    productId?: string;
    slug: string;
    name: string;
    qty: number;
    revenue: number;
  }>;
  daily: Array<{ day: string; orders: number; revenue: number }>;
};

export type { Collection, CmsContent, JournalPost, Product } from './catalog';

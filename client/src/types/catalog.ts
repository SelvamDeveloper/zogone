export type ProductImage = { id: string; alt: string; url: string };

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  categorySlug: string;
  collectionSlug: string;
  price: number;
  compareAtPrice: number | null;
  currency: string;
  edition: string;
  shortDescription: string;
  description: string;
  features: string[];
  colors: string[];
  sizes: string[];
  inStock: boolean;
  images: ProductImage[];
  tags: string[];
};

export type Collection = {
  id: string;
  name: string;
  slug: string;
  status: string;
  editionSize: number;
  tagline: string;
  story: string;
};

export type JournalPost = {
  id: string;
  slug: string;
  title: string;
  category: string;
  date: string;
  excerpt: string;
  image: string;
};

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  color: string;
  size: string;
  qty: number;
};

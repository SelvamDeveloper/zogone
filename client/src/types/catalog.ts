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
  body?: string;
  image: string;
  status?: 'draft' | 'published';
  publishedAt?: string | null;
};

export type CmsHeroSlide = {
  id: string;
  title: string;
  subtitle: string;
  cta: string;
  link: string;
  image: string;
};

export type CmsPromoTile = {
  id: string;
  eyebrow: string;
  title: string;
  cta: string;
  link: string;
  image: string;
};

export type CmsBanner = {
  id: string;
  title: string;
  cta: string;
  link: string;
  image: string;
};

export type ProductLayoutSettings = {
  homeGridColumns: 2 | 3 | 4;
  shopGridColumns: 2 | 3 | 4;
  cardStyle: 'minimal' | 'bordered' | 'overlay';
  imageAspect: 'portrait' | 'square' | 'landscape';
  showEdition: boolean;
  showCompareAt: boolean;
};

export type CmsContent = {
  heroSlides: CmsHeroSlide[];
  promoTiles: CmsPromoTile[];
  bannerPair: CmsBanner[];
  sections: Record<string, string>;
  productLayout: ProductLayoutSettings;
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

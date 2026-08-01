/** Catalog aligned to live assets + Zogone brand naming. */

export const categories = [
  { id: 'cat-oversized', name: 'Oversized Tee', slug: 'oversized-tee', count: 2 },
  { id: 'cat-full-sleeve', name: 'Full Sleeve Tee', slug: 'full-sleeve-tee', count: 0 },
  { id: 'cat-hoodie', name: 'Hoodie', slug: 'hoodie', count: 0 },
];

export const collections = [
  {
    id: 'col-drop-01',
    name: 'Drop 01 — Shadow Orbit',
    slug: 'shadow-orbit',
    status: 'live',
    editionSize: 25,
    tagline: 'Handmade bleach-art on heavy cotton. Numbered. Ultra-limited.',
    story: 'Drawn from forgotten sky maps and quiet rooms of history.',
  },
];

const PRODUCT_IMAGE = {
  id: '1',
  alt: 'Zogone bleach-art oversized tee',
  url: 'https://zogone.com/wp-content/uploads/2023/02/zogone-1.png',
};

const SHORT =
  'Handmade bleach-art oversized tee on 280 GSM interlock cotton. Soft oversized fit. Numbered limited piece.';

const FEATURES = [
  'Cotton Interlock Fabric',
  '280 GSM Heavy Fit',
  'Extremely Soft Oversize Fit',
  'Handmade Bleach Art',
  'Numbered Limited Edition',
];

export const products = [
  {
    id: '89',
    slug: 'shadow-orbit-tee',
    name: 'Shadow Orbit Tee',
    category: 'Oversized Tee',
    categorySlug: 'oversized-tee',
    collectionSlug: 'shadow-orbit',
    price: 14999,
    compareAtPrice: 19999,
    currency: 'INR',
    edition: 'Drop 01 · Edition of 25',
    shortDescription: SHORT,
    description:
      'The Shadow Orbit Tee is bleach-painted by hand on heavy cotton. Each piece carries a unique edge — no two fields are identical. Built for rarity, not trend cycles.',
    features: FEATURES,
    colors: ['Black'],
    sizes: ['M', 'L'],
    inStock: true,
    images: [PRODUCT_IMAGE, { ...PRODUCT_IMAGE, id: '2' }],
    tags: ['limited', 'bleach-art'],
  },
  {
    id: '1739',
    slug: 'void-mark-tee',
    name: 'Void Mark Tee',
    category: 'Oversized Tee',
    categorySlug: 'oversized-tee',
    collectionSlug: 'shadow-orbit',
    price: 14999,
    compareAtPrice: 19999,
    currency: 'INR',
    edition: 'Drop 01 · Edition of 25',
    shortDescription:
      'A quieter bleach gesture on heavy cotton. Collectible numbering. Soft oversized fit.',
    description:
      'Void Mark is a quieter piece in Drop 01 — a single bleach gesture on heavy cotton, made for those who notice the hidden things.',
    features: FEATURES,
    colors: ['Black'],
    sizes: ['M', 'L', 'XL'],
    inStock: true,
    images: [PRODUCT_IMAGE],
    tags: ['limited', 'bleach-art'],
  },
];

export const journalPosts = [
  {
    id: 'j1',
    slug: 'crystal-clear-essential',
    title: 'Zogone Crystal Clear Essential',
    category: 'Accessories',
    date: 'February 17, 2023',
    excerpt: 'Continue Reading',
    image:
      'https://zogone.com/wp-content/uploads/2023/09/20230930183008_fpdl.in_white-tshirt-mockup-with-green-leaves_838754-4671_large.jpg',
  },
  {
    id: 'j2',
    slug: 'hand-picking-cotton',
    title: 'Hand Picking Cotton',
    category: 'Fashion',
    date: 'February 17, 2023',
    excerpt: 'Continue Reading',
    image:
      'https://zogone.com/wp-content/uploads/2023/09/20230930182216_fpdl.in_professional-t-shirt-product-shot-hanging-display-generative-ai_978425-635_large.jpg',
  },
  {
    id: 'j3',
    slug: 'shadow-comfort',
    title: "Shadow Comfort zogone T-shirt's",
    category: 'Collection',
    date: 'February 17, 2023',
    excerpt: 'Continue Reading',
    image:
      'https://zogone.com/wp-content/uploads/2023/09/20230930182310_fpdl.in_free-photo-new-colorful-tshirts-mockup-with-copy-space-drak-color-background_505522-801_large.jpg',
  },
];

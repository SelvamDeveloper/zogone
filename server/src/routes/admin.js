import { Router } from 'express';
import {
  getStore,
  nextId,
  saveStore,
  slugify,
  syncCategoryCounts,
} from '../store/db.js';
import { auth, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(auth, requireAdmin);

function normalizeList(value) {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return [];
}

function normalizeImages(value, name) {
  if (Array.isArray(value) && value.length) {
    return value.map((img, i) => ({
      id: String(img.id || String(i + 1)),
      alt: String(img.alt || name || 'Product image'),
      url: String(img.url || ''),
    })).filter((img) => img.url);
  }
  if (typeof value === 'string' && value.trim()) {
    return [
      {
        id: '1',
        alt: name || 'Product image',
        url: value.trim(),
      },
    ];
  }
  return [];
}

function productFromBody(body, existing = null) {
  const name = String(body.name || existing?.name || '').trim();
  if (!name) throw Object.assign(new Error('Name is required'), { status: 400 });

  const slug = slugify(body.slug || existing?.slug || name);
  if (!slug) throw Object.assign(new Error('Valid slug required'), { status: 400 });

  const price = Number(body.price);
  if (!Number.isFinite(price) || price < 0) {
    throw Object.assign(new Error('Valid price required'), { status: 400 });
  }

  let compareAtPrice = body.compareAtPrice;
  if (compareAtPrice === '' || compareAtPrice == null) compareAtPrice = null;
  else {
    compareAtPrice = Number(compareAtPrice);
    if (!Number.isFinite(compareAtPrice)) compareAtPrice = null;
  }

  const images = normalizeImages(body.images ?? body.imageUrl, name);
  if (!images.length) {
    throw Object.assign(new Error('At least one image URL is required'), { status: 400 });
  }

  return {
    id: existing?.id || nextId('prod'),
    slug,
    name,
    category: String(body.category || existing?.category || 'Oversized Tee').trim(),
    categorySlug: slugify(body.categorySlug || body.category || existing?.categorySlug || 'oversized-tee'),
    collectionSlug: slugify(
      body.collectionSlug || existing?.collectionSlug || 'shadow-orbit',
    ),
    price,
    compareAtPrice,
    currency: String(body.currency || existing?.currency || 'INR'),
    edition: String(body.edition || existing?.edition || '').trim(),
    shortDescription: String(body.shortDescription || existing?.shortDescription || '').trim(),
    description: String(body.description || existing?.description || '').trim(),
    features: normalizeList(body.features ?? existing?.features),
    colors: normalizeList(body.colors ?? existing?.colors) || ['Black'],
    sizes: normalizeList(body.sizes ?? existing?.sizes) || ['M', 'L'],
    inStock: body.inStock === undefined ? (existing?.inStock ?? true) : Boolean(body.inStock),
    images,
    tags: normalizeList(body.tags ?? existing?.tags),
  };
}

router.get('/stats', (_req, res) => {
  const db = getStore();
  const byStatus = db.orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});
  const revenue = db.orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + (o.total || 0), 0);

  res.json({
    products: db.products.length,
    inStock: db.products.filter((p) => p.inStock).length,
    categories: db.categories.length,
    collections: db.collections.length,
    journal: db.journal.length,
    orders: db.orders.length,
    ordersByStatus: byStatus,
    revenue,
    currency: 'INR',
  });
});

/* ── Products ── */
router.get('/products', (_req, res) => {
  res.json(getStore().products);
});

router.get('/products/:id', (req, res) => {
  const product = getStore().products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

router.post('/products', (req, res) => {
  try {
    const db = getStore();
    const product = productFromBody(req.body);
    if (db.products.some((p) => p.slug === product.slug)) {
      return res.status(400).json({ message: 'Slug already exists' });
    }
    db.products.unshift(product);
    syncCategoryCounts();
    saveStore();
    res.status(201).json(product);
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
});

router.put('/products/:id', (req, res) => {
  try {
    const db = getStore();
    const idx = db.products.findIndex((p) => p.id === req.params.id);
    if (idx < 0) return res.status(404).json({ message: 'Product not found' });
    const product = productFromBody(req.body, db.products[idx]);
    if (db.products.some((p) => p.slug === product.slug && p.id !== product.id)) {
      return res.status(400).json({ message: 'Slug already exists' });
    }
    db.products[idx] = product;
    syncCategoryCounts();
    saveStore();
    res.json(product);
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
});

router.delete('/products/:id', (req, res) => {
  const db = getStore();
  const before = db.products.length;
  db.products = db.products.filter((p) => p.id !== req.params.id);
  if (db.products.length === before) {
    return res.status(404).json({ message: 'Product not found' });
  }
  syncCategoryCounts();
  saveStore();
  res.json({ message: 'Deleted' });
});

/* ── Categories ── */
router.get('/categories', (_req, res) => {
  res.json(getStore().categories);
});

router.post('/categories', (req, res) => {
  const name = String(req.body.name || '').trim();
  if (!name) return res.status(400).json({ message: 'Name required' });
  const db = getStore();
  const slug = slugify(req.body.slug || name);
  if (db.categories.some((c) => c.slug === slug)) {
    return res.status(400).json({ message: 'Slug already exists' });
  }
  const category = { id: nextId('cat'), name, slug, count: 0 };
  db.categories.push(category);
  syncCategoryCounts();
  saveStore();
  res.status(201).json(category);
});

router.put('/categories/:id', (req, res) => {
  const db = getStore();
  const cat = db.categories.find((c) => c.id === req.params.id);
  if (!cat) return res.status(404).json({ message: 'Category not found' });
  if (req.body.name) cat.name = String(req.body.name).trim();
  if (req.body.slug) {
    const slug = slugify(req.body.slug);
    if (db.categories.some((c) => c.slug === slug && c.id !== cat.id)) {
      return res.status(400).json({ message: 'Slug already exists' });
    }
    cat.slug = slug;
  }
  syncCategoryCounts();
  saveStore();
  res.json(cat);
});

router.delete('/categories/:id', (req, res) => {
  const db = getStore();
  const before = db.categories.length;
  db.categories = db.categories.filter((c) => c.id !== req.params.id);
  if (db.categories.length === before) {
    return res.status(404).json({ message: 'Category not found' });
  }
  saveStore();
  res.json({ message: 'Deleted' });
});

/* ── Collections / Drops ── */
router.get('/collections', (_req, res) => {
  res.json(getStore().collections);
});

router.post('/collections', (req, res) => {
  const name = String(req.body.name || '').trim();
  if (!name) return res.status(400).json({ message: 'Name required' });
  const db = getStore();
  const slug = slugify(req.body.slug || name);
  if (db.collections.some((c) => c.slug === slug)) {
    return res.status(400).json({ message: 'Slug already exists' });
  }
  const collection = {
    id: nextId('col'),
    name,
    slug,
    status: String(req.body.status || 'draft'),
    editionSize: Number(req.body.editionSize) || 0,
    tagline: String(req.body.tagline || '').trim(),
    story: String(req.body.story || '').trim(),
  };
  db.collections.unshift(collection);
  saveStore();
  res.status(201).json(collection);
});

router.put('/collections/:id', (req, res) => {
  const db = getStore();
  const col = db.collections.find((c) => c.id === req.params.id);
  if (!col) return res.status(404).json({ message: 'Collection not found' });
  if (req.body.name != null) col.name = String(req.body.name).trim();
  if (req.body.slug != null) {
    const slug = slugify(req.body.slug);
    if (db.collections.some((c) => c.slug === slug && c.id !== col.id)) {
      return res.status(400).json({ message: 'Slug already exists' });
    }
    col.slug = slug;
  }
  if (req.body.status != null) col.status = String(req.body.status);
  if (req.body.editionSize != null) col.editionSize = Number(req.body.editionSize) || 0;
  if (req.body.tagline != null) col.tagline = String(req.body.tagline).trim();
  if (req.body.story != null) col.story = String(req.body.story).trim();
  saveStore();
  res.json(col);
});

router.delete('/collections/:id', (req, res) => {
  const db = getStore();
  const before = db.collections.length;
  db.collections = db.collections.filter((c) => c.id !== req.params.id);
  if (db.collections.length === before) {
    return res.status(404).json({ message: 'Collection not found' });
  }
  saveStore();
  res.json({ message: 'Deleted' });
});

/* ── Journal ── */
router.get('/journal', (_req, res) => {
  res.json(getStore().journal);
});

router.post('/journal', (req, res) => {
  const title = String(req.body.title || '').trim();
  if (!title) return res.status(400).json({ message: 'Title required' });
  const db = getStore();
  const slug = slugify(req.body.slug || title);
  const post = {
    id: nextId('j'),
    slug,
    title,
    category: String(req.body.category || 'Notes').trim(),
    date: String(req.body.date || new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })),
    excerpt: String(req.body.excerpt || 'Continue Reading').trim(),
    image: String(req.body.image || '').trim(),
  };
  db.journal.unshift(post);
  saveStore();
  res.status(201).json(post);
});

router.put('/journal/:id', (req, res) => {
  const db = getStore();
  const post = db.journal.find((j) => j.id === req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  for (const key of ['title', 'category', 'date', 'excerpt', 'image']) {
    if (req.body[key] != null) post[key] = String(req.body[key]).trim();
  }
  if (req.body.slug != null) post.slug = slugify(req.body.slug);
  saveStore();
  res.json(post);
});

router.delete('/journal/:id', (req, res) => {
  const db = getStore();
  const before = db.journal.length;
  db.journal = db.journal.filter((j) => j.id !== req.params.id);
  if (db.journal.length === before) {
    return res.status(404).json({ message: 'Post not found' });
  }
  saveStore();
  res.json({ message: 'Deleted' });
});

/* ── Orders ── */
router.get('/orders', (req, res) => {
  const status = String(req.query.status || '').trim();
  let orders = getStore().orders;
  if (status) orders = orders.filter((o) => o.status === status);
  res.json(orders);
});

router.get('/orders/:id', (req, res) => {
  const order = getStore().orders.find(
    (o) => o.id === req.params.id || o.number === req.params.id,
  );
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
});

router.patch('/orders/:id', (req, res) => {
  const db = getStore();
  const order = db.orders.find(
    (o) => o.id === req.params.id || o.number === req.params.id,
  );
  if (!order) return res.status(404).json({ message: 'Order not found' });

  const allowed = ['pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];
  if (req.body.status != null) {
    const status = String(req.body.status);
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${allowed.join(', ')}` });
    }
    order.status = status;
  }
  if (req.body.notes != null) order.notes = String(req.body.notes).trim();
  if (req.body.tracking != null) order.tracking = String(req.body.tracking).trim();
  order.updatedAt = new Date().toISOString();
  saveStore();
  res.json(order);
});

/* ── Settings ── */
router.get('/settings', (_req, res) => {
  res.json(getStore().settings);
});

router.put('/settings', (req, res) => {
  const db = getStore();
  const keys = [
    'promoBar',
    'newsletterHeading',
    'newsletterText',
    'contactEmail',
    'contactPhone',
    'storeNote',
  ];
  for (const key of keys) {
    if (req.body[key] != null) db.settings[key] = String(req.body[key]);
  }
  saveStore();
  res.json(db.settings);
});

export default router;

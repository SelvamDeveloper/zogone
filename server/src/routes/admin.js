import { Router } from 'express';
import {
  getStore,
  nextId,
  saveStore,
  slugify,
  syncCategoryCounts,
} from '../store/db.js';
import { auth, requireAdmin } from '../middleware/auth.js';
import { notifyOrderStatus } from '../mail/notifications.js';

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

  const contacts = db.contacts || [];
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
    contacts: contacts.length,
    contactsNew: contacts.filter((c) => c.status === 'new').length,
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
  if (db.journal.some((j) => j.slug === slug)) {
    return res.status(400).json({ message: 'Slug already exists' });
  }
  const status = ['draft', 'published'].includes(req.body.status)
    ? req.body.status
    : 'published';
  const post = {
    id: nextId('j'),
    slug,
    title,
    category: String(req.body.category || 'Notes').trim(),
    date: String(
      req.body.date ||
        new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
    ),
    excerpt: String(req.body.excerpt || '').trim(),
    body: String(req.body.body || '').trim(),
    image: String(req.body.image || '').trim(),
    status,
    publishedAt: status === 'published' ? new Date().toISOString() : null,
  };
  db.journal.unshift(post);
  saveStore();
  res.status(201).json(post);
});

router.put('/journal/:id', (req, res) => {
  const db = getStore();
  const post = db.journal.find((j) => j.id === req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  for (const key of ['title', 'category', 'date', 'excerpt', 'image', 'body']) {
    if (req.body[key] != null) post[key] = String(req.body[key]).trim();
  }
  if (req.body.slug != null) {
    const slug = slugify(req.body.slug);
    if (db.journal.some((j) => j.slug === slug && j.id !== post.id)) {
      return res.status(400).json({ message: 'Slug already exists' });
    }
    post.slug = slug;
  }
  if (req.body.status != null) {
    const status = String(req.body.status);
    if (!['draft', 'published'].includes(status)) {
      return res.status(400).json({ message: 'Status must be draft or published' });
    }
    if (status === 'published' && post.status !== 'published') {
      post.publishedAt = new Date().toISOString();
    }
    post.status = status;
  }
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

  const previousStatus = order.status;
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

  if (req.body.status != null && order.status !== previousStatus) {
    void notifyOrderStatus(order, previousStatus).catch((err) => {
      console.error('[notify] order status failed:', err.message);
    });
  }

  res.json(order);
});

/* ── Contacts ── */
router.get('/contacts', (req, res) => {
  const db = getStore();
  let list = [...(db.contacts || [])];
  const status = req.query.status ? String(req.query.status) : '';
  if (status && status !== 'all') {
    list = list.filter((c) => c.status === status);
  }
  const q = req.query.q ? String(req.query.q).toLowerCase().trim() : '';
  if (q) {
    list = list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q) ||
        (c.message || '').toLowerCase().includes(q),
    );
  }
  res.json(list);
});

router.get('/contacts/:id', (req, res) => {
  const contact = (getStore().contacts || []).find((c) => c.id === req.params.id);
  if (!contact) return res.status(404).json({ message: 'Message not found' });
  res.json(contact);
});

router.patch('/contacts/:id', (req, res) => {
  const db = getStore();
  if (!db.contacts) db.contacts = [];
  const contact = db.contacts.find((c) => c.id === req.params.id);
  if (!contact) return res.status(404).json({ message: 'Message not found' });

  const allowed = ['new', 'read', 'archived'];
  if (req.body.status != null) {
    const status = String(req.body.status);
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${allowed.join(', ')}` });
    }
    contact.status = status;
  }
  if (req.body.notes != null) contact.notes = String(req.body.notes).trim();
  contact.updatedAt = new Date().toISOString();
  saveStore();
  res.json(contact);
});

router.delete('/contacts/:id', (req, res) => {
  const db = getStore();
  if (!db.contacts) db.contacts = [];
  const idx = db.contacts.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Message not found' });
  db.contacts.splice(idx, 1);
  saveStore();
  res.status(204).end();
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
    'contactStore',
    'contactHours',
    'contactMapHint',
    'notifyAdminEmail',
  ];
  for (const key of keys) {
    if (req.body[key] != null) db.settings[key] = String(req.body[key]);
  }
  const boolKeys = [
    'emailNotifyCustomerOrders',
    'emailNotifyAdminOrders',
    'emailNotifyStatusUpdates',
    'emailNotifyAdminContacts',
    'emailNotifyContactAutoReply',
  ];
  for (const key of boolKeys) {
    if (req.body[key] != null) db.settings[key] = Boolean(req.body[key]);
  }
  saveStore();
  res.json(db.settings);
});

/* ── CMS (homepage + product layout) ── */
router.get('/cms', (_req, res) => {
  res.json(getStore().cms);
});

router.put('/cms', (req, res) => {
  const db = getStore();
  const body = req.body || {};

  if (Array.isArray(body.heroSlides)) {
    db.cms.heroSlides = body.heroSlides.map((s, i) => ({
      id: String(s.id || `hero-${i + 1}`),
      title: String(s.title || '').trim(),
      subtitle: String(s.subtitle || '').trim(),
      cta: String(s.cta || 'Shop now').trim(),
      link: String(s.link || '/shop/').trim(),
      image: String(s.image || '').trim(),
    }));
  }
  if (Array.isArray(body.promoTiles)) {
    db.cms.promoTiles = body.promoTiles.map((s, i) => ({
      id: String(s.id || `tile-${i + 1}`),
      eyebrow: String(s.eyebrow || '').trim(),
      title: String(s.title || '').trim(),
      cta: String(s.cta || 'SEE MORE').trim(),
      link: String(s.link || '/shop/').trim(),
      image: String(s.image || '').trim(),
    }));
  }
  if (Array.isArray(body.bannerPair)) {
    db.cms.bannerPair = body.bannerPair.map((s, i) => ({
      id: String(s.id || `banner-${i + 1}`),
      title: String(s.title || '').trim(),
      cta: String(s.cta || 'SHOP').trim(),
      link: String(s.link || '/shop/').trim(),
      image: String(s.image || '').trim(),
    }));
  }
  if (body.sections && typeof body.sections === 'object') {
    db.cms.sections = { ...db.cms.sections, ...body.sections };
    for (const key of Object.keys(db.cms.sections)) {
      db.cms.sections[key] = String(db.cms.sections[key] ?? '');
    }
  }
  if (body.productLayout && typeof body.productLayout === 'object') {
    const pl = body.productLayout;
    const cols = (n, fallback) => {
      const v = Number(n);
      return [2, 3, 4].includes(v) ? v : fallback;
    };
    db.cms.productLayout = {
      homeGridColumns: cols(pl.homeGridColumns, db.cms.productLayout.homeGridColumns),
      shopGridColumns: cols(pl.shopGridColumns, db.cms.productLayout.shopGridColumns),
      cardStyle: ['minimal', 'bordered', 'overlay'].includes(pl.cardStyle)
        ? pl.cardStyle
        : db.cms.productLayout.cardStyle,
      imageAspect: ['portrait', 'square', 'landscape'].includes(pl.imageAspect)
        ? pl.imageAspect
        : db.cms.productLayout.imageAspect,
      showEdition: pl.showEdition != null ? Boolean(pl.showEdition) : db.cms.productLayout.showEdition,
      showCompareAt:
        pl.showCompareAt != null ? Boolean(pl.showCompareAt) : db.cms.productLayout.showCompareAt,
    };
  }

  saveStore();
  res.json(db.cms);
});

export default router;

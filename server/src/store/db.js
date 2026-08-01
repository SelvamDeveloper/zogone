import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import {
  products as seedProducts,
  categories as seedCategories,
  collections as seedCollections,
  journalPosts as seedJournal,
} from '../data/catalog.js';
import { defaultCms } from '../cms/defaultCms.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.VERCEL
  ? path.join('/tmp', 'zogone-data')
  : path.join(__dirname, '../../data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

let store = null;

function defaultSettings() {
  return {
    promoBar: 'Drop 01 is live — handmade bleach-art, numbered pieces. Shop Now!',
    newsletterHeading: 'Drop alerts',
    newsletterText:
      'Sign up for limited releases, lore notes, and early access — not endless discount noise.',
    contactEmail: 'hello@zogone.com',
    contactPhone: '7871229126',
    storeNote: 'Online only — India',
    contactStore: 'Online only — India',
    contactHours: 'Replies within 1–2 business days',
    contactMapHint: 'Reach us at hello@zogone.com or Instagram @zogonedotcom.',
    notifyAdminEmail: process.env.MAIL_NOTIFY_TO || process.env.ADMIN_EMAIL || 'admin@zogone.com',
    emailNotifyCustomerOrders: true,
    emailNotifyAdminOrders: true,
    emailNotifyStatusUpdates: true,
    emailNotifyAdminContacts: true,
    emailNotifyContactAutoReply: true,
  };
}

async function buildDefaultStore() {
  const email = (process.env.ADMIN_EMAIL || 'admin@zogone.com').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'admin123';
  const passwordHash = await bcrypt.hash(password, 10);

  return {
    users: [
      {
        id: 'admin-1',
        name: 'Zogone Admin',
        email,
        passwordHash,
        role: 'admin',
        createdAt: new Date().toISOString(),
      },
    ],
    products: structuredClone(seedProducts),
    categories: structuredClone(seedCategories),
    collections: structuredClone(seedCollections),
    journal: structuredClone(seedJournal).map((p) => ({
      ...p,
      body: p.body || '',
      status: p.status || 'published',
      publishedAt: p.publishedAt || new Date().toISOString(),
    })),
    orders: [],
    contacts: [],
    settings: defaultSettings(),
    cms: defaultCms(),
  };
}

function persist() {
  if (!store) return;
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

export async function initStore() {
  if (store) return store;

  if (fs.existsSync(STORE_PATH)) {
    store = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
    if (!store.settings) store.settings = defaultSettings();
    else store.settings = { ...defaultSettings(), ...store.settings };
    if (!store.orders) store.orders = [];
    if (!store.contacts) store.contacts = [];
    if (!store.cms) store.cms = defaultCms();
    else store.cms = {
      ...defaultCms(),
      ...store.cms,
      sections: { ...defaultCms().sections, ...(store.cms.sections || {}) },
      productLayout: { ...defaultCms().productLayout, ...(store.cms.productLayout || {}) },
      heroSlides: store.cms.heroSlides?.length ? store.cms.heroSlides : defaultCms().heroSlides,
      promoTiles: store.cms.promoTiles?.length ? store.cms.promoTiles : defaultCms().promoTiles,
      bannerPair: store.cms.bannerPair?.length ? store.cms.bannerPair : defaultCms().bannerPair,
    };
    if (Array.isArray(store.journal)) {
      store.journal = store.journal.map((p) => ({
        ...p,
        body: p.body || '',
        status: p.status || 'published',
        publishedAt: p.publishedAt || null,
      }));
    }
    if (!store.users?.length) {
      const fresh = await buildDefaultStore();
      store.users = fresh.users;
      persist();
    }
    return store;
  }

  store = await buildDefaultStore();
  persist();
  console.log(
    `Seeded admin: ${store.users[0].email} (password from ADMIN_PASSWORD or admin123)`,
  );
  return store;
}

export function getStore() {
  if (!store) throw new Error('Store not initialized — call initStore() first');
  return store;
}

export function saveStore() {
  persist();
}

export function syncCategoryCounts() {
  const db = getStore();
  for (const cat of db.categories) {
    cat.count = db.products.filter((p) => p.categorySlug === cat.slug).length;
  }
}

export function nextId(prefix) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

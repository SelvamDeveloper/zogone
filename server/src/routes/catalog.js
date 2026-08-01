import { Router } from 'express';
import { getStore } from '../store/db.js';

const router = Router();

router.get('/products', (_req, res) => {
  const { products } = getStore();
  res.set('Cache-Control', 'no-store');
  res.json(products);
});

router.get('/products/:slug', (req, res) => {
  const product = getStore().products.find((p) => p.slug === req.params.slug);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

router.get('/categories', (_req, res) => {
  res.json(getStore().categories);
});

router.get('/collections', (_req, res) => {
  res.json(getStore().collections);
});

router.get('/drops/current', (_req, res) => {
  const { collections } = getStore();
  const current = collections.find((c) => c.status === 'live') || collections[0] || null;
  res.json(current);
});

router.get('/journal', (_req, res) => {
  res.json(getStore().journal);
});

router.get('/settings', (_req, res) => {
  res.json(getStore().settings);
});

export default router;

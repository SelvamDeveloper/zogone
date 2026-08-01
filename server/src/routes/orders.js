import { Router } from 'express';
import { getStore, nextId, saveStore } from '../store/db.js';
import { notifyOrderPlaced } from '../mail/notifications.js';

const router = Router();

function orderNumber() {
  const n = Math.floor(100000 + Math.random() * 900000);
  return `ZG-${n}`;
}

router.post('/', (req, res) => {
  const {
    email,
    name,
    phone,
    address,
    city,
    state,
    pincode,
    notes,
    items,
  } = req.body || {};

  if (!email || !name || !Array.isArray(items) || !items.length) {
    return res.status(400).json({ message: 'Name, email, and cart items are required' });
  }

  const db = getStore();
  const lineItems = [];
  let subtotal = 0;

  for (const raw of items) {
    const product = db.products.find(
      (p) => p.id === raw.productId || p.slug === raw.slug,
    );
    if (!product) {
      return res.status(400).json({ message: `Product not found: ${raw.slug || raw.productId}` });
    }
    if (!product.inStock) {
      return res.status(400).json({ message: `${product.name} is out of stock` });
    }
    const qty = Math.max(1, Number(raw.qty) || 1);
    const size = String(raw.size || product.sizes[0] || '');
    const color = String(raw.color || product.colors[0] || '');
    if (product.sizes.length && !product.sizes.includes(size)) {
      return res.status(400).json({ message: `Invalid size for ${product.name}` });
    }
    lineItems.push({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0]?.url || '',
      color,
      size,
      qty,
      lineTotal: product.price * qty,
    });
    subtotal += product.price * qty;
  }

  const order = {
    id: nextId('ord'),
    number: orderNumber(),
    status: 'pending',
    email: String(email).trim().toLowerCase(),
    name: String(name).trim(),
    phone: String(phone || '').trim(),
    shipping: {
      address: String(address || '').trim(),
      city: String(city || '').trim(),
      state: String(state || '').trim(),
      pincode: String(pincode || '').trim(),
    },
    notes: String(notes || '').trim(),
    items: lineItems,
    subtotal,
    shippingFee: 0,
    total: subtotal,
    currency: 'INR',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.orders.unshift(order);
  saveStore();

  // Fire-and-forget — never block checkout on SMTP
  void notifyOrderPlaced(order).catch((err) => {
    console.error('[notify] order placed failed:', err.message);
  });

  res.status(201).json(order);
});

router.get('/track', (req, res) => {
  const number = String(req.query.orderId || req.query.number || '')
    .trim()
    .toUpperCase();
  const email = String(req.query.email || '')
    .trim()
    .toLowerCase();
  if (!number || !email) {
    return res.status(400).json({ message: 'Order ID and email required' });
  }
  const order = getStore().orders.find(
    (o) => o.number.toUpperCase() === number && o.email === email,
  );
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json({
    number: order.number,
    status: order.status,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    items: order.items,
    total: order.total,
    currency: order.currency,
    shipping: order.shipping,
  });
});

export default router;

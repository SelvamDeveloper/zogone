import { Router } from 'express';
import { getStore, nextId, saveStore } from '../store/db.js';
import { notifyContactMessage } from '../mail/notifications.js';

const router = Router();

router.post('/', (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '')
    .trim()
    .toLowerCase();
  const subject = String(req.body.subject || '').trim();
  const message = String(req.body.message || '').trim();

  if (!name || !email || !subject) {
    return res.status(400).json({ message: 'Name, email, and subject are required' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Enter a valid email address' });
  }

  const db = getStore();
  if (!db.contacts) db.contacts = [];

  const contact = {
    id: nextId('msg'),
    name,
    email,
    subject,
    message,
    status: 'new',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.contacts.unshift(contact);
  saveStore();

  void notifyContactMessage(contact).catch((err) => {
    console.error('[notify] contact failed:', err.message);
  });

  res.status(201).json({ id: contact.id, message: 'Message received' });
});

export default router;

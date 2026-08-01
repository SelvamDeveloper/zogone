import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { getStore } from '../store/db.js';
import { auth, publicUser, requireAdmin, signToken } from '../middleware/auth.js';

const router = Router();

router.post('/admin-login', async (req, res) => {
  const email = String(req.body.email || '')
    .trim()
    .toLowerCase();
  const password = String(req.body.password || '');
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password required' });
  }

  const db = getStore();
  const user = db.users.find((u) => u.email === email);
  if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
    return res.status(401).json({ message: 'Invalid admin credentials' });
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Invalid admin credentials' });

  const token = signToken(user);
  res.json({ token, user: publicUser(user) });
});

router.get('/me', auth, (req, res) => {
  const db = getStore();
  const user = db.users.find((u) => u.id === req.userId);
  if (!user) return res.status(401).json({ message: 'User not found' });
  res.json({ user: publicUser(user) });
});

router.post('/change-password', auth, requireAdmin, async (req, res) => {
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');
  if (newPassword.length < 6) {
    return res.status(400).json({ message: 'New password must be at least 6 characters' });
  }
  const ok = await bcrypt.compare(currentPassword, req.user.passwordHash);
  if (!ok) return res.status(400).json({ message: 'Current password is incorrect' });
  req.user.passwordHash = await bcrypt.hash(newPassword, 10);
  const { saveStore } = await import('../store/db.js');
  saveStore();
  res.json({ message: 'Password updated' });
});

export default router;

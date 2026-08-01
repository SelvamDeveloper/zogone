import jwt from 'jsonwebtoken';
import { getStore } from '../store/db.js';

function jwtSecret() {
  return process.env.JWT_SECRET || 'zogone-dev-secret-change-me';
}

export function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, jwtSecret(), { expiresIn: '7d' });
}

export function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  try {
    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, jwtSecret());
    req.userId = decoded.id;
    req.userRole = decoded.role;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

export function requireAdmin(req, res, next) {
  try {
    const db = getStore();
    const user = db.users.find((u) => u.id === req.userId);
    if (!user) return res.status(401).json({ message: 'User not found' });
    if (user.role !== 'admin' && user.role !== 'super_admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Server error' });
  }
}

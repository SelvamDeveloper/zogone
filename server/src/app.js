import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import catalogRoutes from './routes/catalog.js';
import ordersRoutes from './routes/orders.js';
import contactRoutes from './routes/contact.js';
import adminRoutes from './routes/admin.js';
import uploadsRoutes from './routes/uploads.js';
import reportsRoutes from './routes/reports.js';
import { UPLOAD_DIR } from './middleware/upload.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(
    cors({
      origin(origin, cb) {
        if (!origin) return cb(null, true);
        const allowed = new Set(
          [
            'http://localhost:5173',
            'http://localhost:5174',
            process.env.CLIENT_URL,
            process.env.SITE_DOMAIN,
          ].filter(Boolean),
        );
        if (allowed.has(origin)) return cb(null, true);
        return cb(null, false);
      },
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '4mb' }));
  app.use('/uploads', express.static(UPLOAD_DIR));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'zogone-api', time: new Date().toISOString() });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/catalog', catalogRoutes);
  app.use('/api/orders', ordersRoutes);
  app.use('/api/contact', contactRoutes);
  app.use('/api/admin/uploads', uploadsRoutes);
  app.use('/api/admin/reports', reportsRoutes);
  app.use('/api/admin', adminRoutes);

  app.use('/api', (req, res) => {
    res.status(404).json({ message: `API route not found: ${req.method} ${req.originalUrl}` });
  });

  app.use((err, _req, res, _next) => {
    console.error('API error:', err.message);
    const status = err.name === 'CastError' ? 400 : 500;
    res.status(status).json({ message: err.message || 'Server error' });
  });

  return app;
}

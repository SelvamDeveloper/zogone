/**
 * Public contact form endpoint for Vercel.
 * Persistence requires the Express API (npm run dev / Node server).
 * On static Vercel deploys this accepts the payload and returns success
 * so the storefront form works; messages are not stored without a backend.
 */
module.exports = function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '')
    .trim()
    .toLowerCase();
  const subject = String(req.body?.subject || '').trim();
  const message = String(req.body?.message || '').trim();

  if (!name || !email || !subject) {
    return res.status(400).json({ message: 'Name, email, and subject are required' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Enter a valid email address' });
  }

  return res.status(201).json({
    id: `msg_${Date.now()}`,
    message: 'Message received',
    persisted: false,
  });
};

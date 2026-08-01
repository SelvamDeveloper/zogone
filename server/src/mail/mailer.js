import nodemailer from 'nodemailer';

let transporter = null;

function mailEnabled() {
  return Boolean(process.env.SMTP_HOST || process.env.SMTP_URL);
}

export function getMailConfig() {
  const from =
    process.env.SMTP_FROM ||
    process.env.MAIL_FROM ||
    'Zogone <noreply@zogone.com>';
  const notifyTo =
    process.env.MAIL_NOTIFY_TO ||
    process.env.ADMIN_EMAIL ||
    'admin@zogone.com';
  return { from, notifyTo, enabled: mailEnabled() };
}

function getTransporter() {
  if (transporter) return transporter;
  if (!mailEnabled()) return null;

  if (process.env.SMTP_URL) {
    transporter = nodemailer.createTransport(process.env.SMTP_URL);
    return transporter;
  }

  const port = Number(process.env.SMTP_PORT || 587);
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE === 'true' || port === 465,
    auth:
      process.env.SMTP_USER
        ? {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS || '',
          }
        : undefined,
  });
  return transporter;
}

/**
 * Send an email. When SMTP is not configured, logs the payload (dev-safe)
 * and resolves so checkout never fails because of mail.
 */
export async function sendMail({ to, subject, html, text }) {
  const { from, enabled } = getMailConfig();
  const payload = { from, to, subject, html, text: text || stripHtml(html) };

  if (!enabled) {
    console.log('[mail:dev] SMTP not configured — email logged only');
    console.log(`  to: ${to}`);
    console.log(`  subject: ${subject}`);
    return { ok: true, mode: 'logged' };
  }

  try {
    const tx = getTransporter();
    const info = await tx.sendMail(payload);
    console.log(`[mail] sent → ${to} (${info.messageId || 'ok'})`);
    return { ok: true, mode: 'sent', id: info.messageId };
  } catch (err) {
    console.error('[mail] failed:', err.message);
    return { ok: false, mode: 'error', error: err.message };
  }
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

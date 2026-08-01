import { getStore } from '../store/db.js';
import { getMailConfig, sendMail } from './mailer.js';
import {
  adminNewOrderEmail,
  contactAdminEmail,
  contactAutoReplyEmail,
  orderConfirmationEmail,
  orderStatusEmail,
} from './templates.js';

function siteUrl() {
  return process.env.CLIENT_URL || process.env.SITE_DOMAIN || 'http://localhost:5173';
}

function adminInbox() {
  const db = getStore();
  return (
    db.settings?.notifyAdminEmail ||
    getMailConfig().notifyTo ||
    db.settings?.contactEmail ||
    'admin@zogone.com'
  );
}

function notificationsOn(key) {
  const db = getStore();
  const settings = db.settings || {};
  if (settings[key] === false || settings[key] === 'false') return false;
  return true;
}

export async function notifyOrderPlaced(order) {
  const results = [];
  if (notificationsOn('emailNotifyCustomerOrders')) {
    const tpl = orderConfirmationEmail(order, siteUrl());
    results.push(
      await sendMail({ to: order.email, subject: tpl.subject, html: tpl.html }),
    );
  }
  if (notificationsOn('emailNotifyAdminOrders')) {
    const tpl = adminNewOrderEmail(order);
    results.push(
      await sendMail({ to: adminInbox(), subject: tpl.subject, html: tpl.html }),
    );
  }
  return results;
}

export async function notifyOrderStatus(order, previousStatus) {
  if (!notificationsOn('emailNotifyStatusUpdates')) return [];
  if (previousStatus && previousStatus === order.status) return [];
  const tpl = orderStatusEmail(order);
  return [await sendMail({ to: order.email, subject: tpl.subject, html: tpl.html })];
}

export async function notifyContactMessage(contact) {
  const results = [];
  if (notificationsOn('emailNotifyAdminContacts')) {
    const tpl = contactAdminEmail(contact);
    results.push(
      await sendMail({ to: adminInbox(), subject: tpl.subject, html: tpl.html }),
    );
  }
  if (notificationsOn('emailNotifyContactAutoReply')) {
    const tpl = contactAutoReplyEmail(contact);
    results.push(
      await sendMail({ to: contact.email, subject: tpl.subject, html: tpl.html }),
    );
  }
  return results;
}

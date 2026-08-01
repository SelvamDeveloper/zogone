function money(amount, currency = 'INR') {
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);
  } catch {
    return `₹${amount}`;
  }
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function layout({ title, preheader, body }) {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:#f3f1ee;font-family:Georgia,'Times New Roman',serif;color:#111;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f3f1ee;padding:32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width:560px;background:#fff;border:1px solid #e5e1db;">
          <tr>
            <td style="padding:28px 28px 12px;border-bottom:1px solid #e5e1db;">
              <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#8a847c;">Zogone</div>
              <h1 style="margin:8px 0 0;font-size:26px;font-weight:600;line-height:1.25;">${escapeHtml(title)}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 28px 32px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#333;">
              ${body}
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px;background:#111;color:#ede8e1;font-family:Arial,Helvetica,sans-serif;font-size:12px;">
              Handmade bleach-art · Ultra-limited drops · Since 2024
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function itemsTable(order) {
  const rows = (order.items || [])
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #eee;">
          <strong>${escapeHtml(item.name)}</strong><br/>
          <span style="color:#777;font-size:12px;">${escapeHtml(item.color)} · ${escapeHtml(item.size)} · Qty ${item.qty}</span>
        </td>
        <td align="right" style="padding:10px 0;border-bottom:1px solid #eee;white-space:nowrap;">
          ${money(item.lineTotal, order.currency)}
        </td>
      </tr>`,
    )
    .join('');

  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:16px 0;">
      ${rows}
      <tr>
        <td style="padding-top:14px;"><strong>Total</strong></td>
        <td align="right" style="padding-top:14px;"><strong>${money(order.total, order.currency)}</strong></td>
      </tr>
    </table>`;
}

export function orderConfirmationEmail(order, siteUrl) {
  const track = `${siteUrl.replace(/\/$/, '')}/track-order/`;
  const ship = order.shipping || {};
  const body = `
    <p>Hi ${escapeHtml(order.name)},</p>
    <p>Thank you for your order. We’ve received <strong>${escapeHtml(order.number)}</strong> and will update you as it moves through the studio.</p>
    ${itemsTable(order)}
    <p style="margin:0 0 4px;"><strong>Ship to</strong></p>
    <p style="margin:0 0 16px;color:#555;">
      ${escapeHtml(ship.address)}<br/>
      ${escapeHtml([ship.city, ship.state, ship.pincode].filter(Boolean).join(', '))}<br/>
      ${escapeHtml(order.phone || '')}
    </p>
    ${order.notes ? `<p><strong>Notes:</strong> ${escapeHtml(order.notes)}</p>` : ''}
    <p><a href="${escapeHtml(track)}" style="color:#111;">Track your order</a></p>
  `;
  return {
    subject: `Order confirmed — ${order.number}`,
    html: layout({
      title: 'Order confirmed',
      preheader: `Your Zogone order ${order.number} is in.`,
      body,
    }),
  };
}

export function adminNewOrderEmail(order) {
  const ship = order.shipping || {};
  const body = `
    <p>A new order just landed.</p>
    <p>
      <strong>${escapeHtml(order.number)}</strong><br/>
      ${escapeHtml(order.name)} · <a href="mailto:${escapeHtml(order.email)}">${escapeHtml(order.email)}</a><br/>
      ${escapeHtml(order.phone || 'No phone')}
    </p>
    ${itemsTable(order)}
    <p style="color:#555;">
      ${escapeHtml(ship.address)}<br/>
      ${escapeHtml([ship.city, ship.state, ship.pincode].filter(Boolean).join(', '))}
    </p>
    ${order.notes ? `<p><strong>Customer notes:</strong> ${escapeHtml(order.notes)}</p>` : ''}
  `;
  return {
    subject: `New order ${order.number} — ${money(order.total, order.currency)}`,
    html: layout({
      title: 'New order',
      preheader: `${order.number} from ${order.name}`,
      body,
    }),
  };
}

export function orderStatusEmail(order) {
  const statusCopy = {
    pending: 'We’re reviewing your order.',
    confirmed: 'Your order is confirmed and queued for the studio.',
    packed: 'Your piece is packed and ready to leave.',
    shipped: 'Your order is on the way.',
    delivered: 'Your order was marked delivered. Wear it well.',
    cancelled: 'This order was cancelled. Reply if you need help.',
  };
  const body = `
    <p>Hi ${escapeHtml(order.name)},</p>
    <p>Update on <strong>${escapeHtml(order.number)}</strong>: status is now <strong>${escapeHtml(order.status)}</strong>.</p>
    <p>${escapeHtml(statusCopy[order.status] || 'Your order status was updated.')}</p>
    ${order.tracking ? `<p><strong>Tracking:</strong> ${escapeHtml(order.tracking)}</p>` : ''}
    ${itemsTable(order)}
  `;
  return {
    subject: `Order ${order.number} — ${order.status}`,
    html: layout({
      title: 'Order update',
      preheader: `${order.number} is now ${order.status}`,
      body,
    }),
  };
}

export function contactAdminEmail(contact) {
  const body = `
    <p>New message from the Contact page.</p>
    <p>
      <strong>${escapeHtml(contact.name)}</strong><br/>
      <a href="mailto:${escapeHtml(contact.email)}">${escapeHtml(contact.email)}</a>
    </p>
    <p><strong>Subject:</strong> ${escapeHtml(contact.subject)}</p>
    <p style="white-space:pre-wrap;background:#f3f1ee;padding:14px;border:1px solid #e5e1db;">${escapeHtml(contact.message || '(No message body)')}</p>
  `;
  return {
    subject: `Contact: ${contact.subject}`,
    html: layout({
      title: 'New contact message',
      preheader: contact.subject,
      body,
    }),
  };
}

export function contactAutoReplyEmail(contact) {
  const body = `
    <p>Hi ${escapeHtml(contact.name)},</p>
    <p>We received your message about <strong>${escapeHtml(contact.subject)}</strong>. Replies usually land within 1–2 business days.</p>
    <p style="color:#555;">— Zogone</p>
  `;
  return {
    subject: `We got your message — ${contact.subject}`,
    html: layout({
      title: 'Message received',
      preheader: 'Thanks for writing to Zogone.',
      body,
    }),
  };
}

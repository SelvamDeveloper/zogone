import { Router } from 'express';
import ExcelJS from 'exceljs';
import { getStore } from '../store/db.js';
import { auth, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(auth, requireAdmin);

function money(n) {
  return Number(n || 0);
}

function buildAnalytics(db) {
  const orders = db.orders || [];
  const active = orders.filter((o) => o.status !== 'cancelled');
  const revenue = active.reduce((s, o) => s + money(o.total), 0);
  const byStatus = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});

  const productSales = {};
  for (const order of active) {
    for (const item of order.items || []) {
      const key = item.productId || item.slug;
      if (!productSales[key]) {
        productSales[key] = {
          productId: item.productId,
          slug: item.slug,
          name: item.name,
          qty: 0,
          revenue: 0,
        };
      }
      productSales[key].qty += item.qty || 0;
      productSales[key].revenue += money(item.lineTotal);
    }
  }

  const topProducts = Object.values(productSales).sort((a, b) => b.revenue - a.revenue);

  const byDay = {};
  for (const order of active) {
    const day = String(order.createdAt || '').slice(0, 10) || 'unknown';
    if (!byDay[day]) byDay[day] = { day, orders: 0, revenue: 0 };
    byDay[day].orders += 1;
    byDay[day].revenue += money(order.total);
  }
  const daily = Object.values(byDay).sort((a, b) => a.day.localeCompare(b.day));

  const contacts = db.contacts || [];
  return {
    summary: {
      orders: orders.length,
      activeOrders: active.length,
      revenue,
      averageOrderValue: active.length ? revenue / active.length : 0,
      products: (db.products || []).length,
      inStock: (db.products || []).filter((p) => p.inStock).length,
      contacts: contacts.length,
      contactsNew: contacts.filter((c) => c.status === 'new').length,
      journal: (db.journal || []).length,
      currency: 'INR',
    },
    byStatus,
    topProducts,
    daily,
  };
}

router.get('/summary', (_req, res) => {
  res.json(buildAnalytics(getStore()));
});

async function sendWorkbook(res, filename, buildFn) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Zogone Admin';
  workbook.created = new Date();
  await buildFn(workbook);
  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  );
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  await workbook.xlsx.write(res);
  res.end();
}

function styleHeader(row) {
  row.font = { bold: true };
  row.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFEDE8E1' },
  };
}

router.get('/orders.xlsx', async (_req, res) => {
  try {
    const orders = getStore().orders || [];
    await sendWorkbook(res, `zogone-orders-${Date.now()}.xlsx`, async (wb) => {
      const sheet = wb.addWorksheet('Orders');
      sheet.columns = [
        { header: 'Order #', key: 'number', width: 16 },
        { header: 'Date', key: 'createdAt', width: 22 },
        { header: 'Status', key: 'status', width: 12 },
        { header: 'Customer', key: 'name', width: 22 },
        { header: 'Email', key: 'email', width: 28 },
        { header: 'Phone', key: 'phone', width: 16 },
        { header: 'City', key: 'city', width: 16 },
        { header: 'State', key: 'state', width: 14 },
        { header: 'Pincode', key: 'pincode', width: 12 },
        { header: 'Items', key: 'items', width: 10 },
        { header: 'Subtotal', key: 'subtotal', width: 12 },
        { header: 'Shipping', key: 'shippingFee', width: 12 },
        { header: 'Total', key: 'total', width: 12 },
        { header: 'Tracking', key: 'tracking', width: 18 },
        { header: 'Notes', key: 'notes', width: 28 },
      ];
      styleHeader(sheet.getRow(1));
      for (const o of orders) {
        sheet.addRow({
          number: o.number,
          createdAt: o.createdAt,
          status: o.status,
          name: o.name,
          email: o.email,
          phone: o.phone,
          city: o.shipping?.city,
          state: o.shipping?.state,
          pincode: o.shipping?.pincode,
          items: (o.items || []).reduce((n, i) => n + (i.qty || 0), 0),
          subtotal: o.subtotal,
          shippingFee: o.shippingFee,
          total: o.total,
          tracking: o.tracking || '',
          notes: o.notes || '',
        });
      }

      const lines = wb.addWorksheet('Order lines');
      lines.columns = [
        { header: 'Order #', key: 'number', width: 16 },
        { header: 'Product', key: 'name', width: 28 },
        { header: 'SKU/Slug', key: 'slug', width: 22 },
        { header: 'Size', key: 'size', width: 10 },
        { header: 'Color', key: 'color', width: 12 },
        { header: 'Qty', key: 'qty', width: 8 },
        { header: 'Unit price', key: 'price', width: 12 },
        { header: 'Line total', key: 'lineTotal', width: 12 },
      ];
      styleHeader(lines.getRow(1));
      for (const o of orders) {
        for (const item of o.items || []) {
          lines.addRow({
            number: o.number,
            name: item.name,
            slug: item.slug,
            size: item.size,
            color: item.color,
            qty: item.qty,
            price: item.price,
            lineTotal: item.lineTotal,
          });
        }
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Export failed' });
  }
});

router.get('/products.xlsx', async (_req, res) => {
  try {
    const products = getStore().products || [];
    await sendWorkbook(res, `zogone-products-${Date.now()}.xlsx`, async (wb) => {
      const sheet = wb.addWorksheet('Products');
      sheet.columns = [
        { header: 'ID', key: 'id', width: 14 },
        { header: 'Name', key: 'name', width: 28 },
        { header: 'Slug', key: 'slug', width: 22 },
        { header: 'Category', key: 'category', width: 18 },
        { header: 'Collection', key: 'collectionSlug', width: 16 },
        { header: 'Price', key: 'price', width: 12 },
        { header: 'Compare at', key: 'compareAtPrice', width: 12 },
        { header: 'In stock', key: 'inStock', width: 10 },
        { header: 'Edition', key: 'edition', width: 22 },
        { header: 'Tags', key: 'tags', width: 24 },
        { header: 'Image', key: 'image', width: 40 },
      ];
      styleHeader(sheet.getRow(1));
      for (const p of products) {
        sheet.addRow({
          id: p.id,
          name: p.name,
          slug: p.slug,
          category: p.category,
          collectionSlug: p.collectionSlug,
          price: p.price,
          compareAtPrice: p.compareAtPrice,
          inStock: p.inStock ? 'Yes' : 'No',
          edition: p.edition,
          tags: (p.tags || []).join(', '),
          image: p.images?.[0]?.url || '',
        });
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Export failed' });
  }
});

router.get('/contacts.xlsx', async (_req, res) => {
  try {
    const contacts = getStore().contacts || [];
    await sendWorkbook(res, `zogone-contacts-${Date.now()}.xlsx`, async (wb) => {
      const sheet = wb.addWorksheet('Contacts');
      sheet.columns = [
        { header: 'Date', key: 'createdAt', width: 22 },
        { header: 'Status', key: 'status', width: 12 },
        { header: 'Name', key: 'name', width: 22 },
        { header: 'Email', key: 'email', width: 28 },
        { header: 'Subject', key: 'subject', width: 28 },
        { header: 'Message', key: 'message', width: 48 },
      ];
      styleHeader(sheet.getRow(1));
      for (const c of contacts) {
        sheet.addRow({
          createdAt: c.createdAt,
          status: c.status,
          name: c.name,
          email: c.email,
          subject: c.subject,
          message: c.message,
        });
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Export failed' });
  }
});

router.get('/analytics.xlsx', async (_req, res) => {
  try {
    const db = getStore();
    const analytics = buildAnalytics(db);
    await sendWorkbook(res, `zogone-analytics-${Date.now()}.xlsx`, async (wb) => {
      const summary = wb.addWorksheet('Summary');
      summary.columns = [
        { header: 'Metric', key: 'metric', width: 28 },
        { header: 'Value', key: 'value', width: 18 },
      ];
      styleHeader(summary.getRow(1));
      const s = analytics.summary;
      const rows = [
        ['Total orders', s.orders],
        ['Active orders', s.activeOrders],
        ['Revenue (INR)', s.revenue],
        ['Average order value', Math.round(s.averageOrderValue)],
        ['Products', s.products],
        ['In stock', s.inStock],
        ['Contact messages', s.contacts],
        ['New contacts', s.contactsNew],
        ['Journal posts', s.journal],
      ];
      for (const [metric, value] of rows) summary.addRow({ metric, value });

      const statusSheet = wb.addWorksheet('Orders by status');
      statusSheet.columns = [
        { header: 'Status', key: 'status', width: 16 },
        { header: 'Count', key: 'count', width: 10 },
      ];
      styleHeader(statusSheet.getRow(1));
      for (const [status, count] of Object.entries(analytics.byStatus)) {
        statusSheet.addRow({ status, count });
      }

      const top = wb.addWorksheet('Top products');
      top.columns = [
        { header: 'Product', key: 'name', width: 28 },
        { header: 'Slug', key: 'slug', width: 22 },
        { header: 'Qty sold', key: 'qty', width: 12 },
        { header: 'Revenue', key: 'revenue', width: 14 },
      ];
      styleHeader(top.getRow(1));
      for (const p of analytics.topProducts) top.addRow(p);

      const daily = wb.addWorksheet('Daily sales');
      daily.columns = [
        { header: 'Date', key: 'day', width: 14 },
        { header: 'Orders', key: 'orders', width: 10 },
        { header: 'Revenue', key: 'revenue', width: 14 },
      ];
      styleHeader(daily.getRow(1));
      for (const d of analytics.daily) daily.addRow(d);
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Export failed' });
  }
});

export default router;

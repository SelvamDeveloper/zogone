import { useEffect, useState } from 'react';
import { adminApi } from '../../api/admin';
import type { ReportSummary } from '../../types/admin';
import { formatMoney } from '../../utils/formatMoney';
import { getApiErrorMessage } from '../../utils/apiError';
import { zgToast } from '../../utils/toast';
import Button from '../../components/zogone/Button';

export default function AdminReportsPage() {
  const [data, setData] = useState<ReportSummary | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .reportSummary()
      .then((res) => setData(res.data))
      .catch((err) => setError(getApiErrorMessage(err, 'Failed to load analytics')));
  }, []);

  async function exportKind(kind: 'orders' | 'products' | 'contacts' | 'analytics') {
    setBusy(kind);
    try {
      await adminApi.downloadReport(kind);
      zgToast.success(`${kind} Excel downloaded`);
    } catch (err) {
      zgToast.error(err instanceof Error ? err.message : 'Export failed');
    } finally {
      setBusy(null);
    }
  }

  const s = data?.summary;

  return (
    <div>
      <header className="zg-admin__top">
        <div>
          <h1>Reports & analytics</h1>
          <p>Order performance, product sales, and Excel exports with full data.</p>
        </div>
      </header>

      {error ? <p className="zg-error">{error}</p> : null}

      <section className="zg-admin-card">
        <h2>Excel exports</h2>
        <p className="zg-admin-help">
          Download spreadsheets with order lines, catalog, contacts, and analytics sheets.
        </p>
        <div className="zg-admin-actions">
          <Button type="button" disabled={!!busy} onClick={() => exportKind('analytics')}>
            {busy === 'analytics' ? 'Preparing…' : 'Export analytics'}
          </Button>
          <Button type="button" variant="ghost" disabled={!!busy} onClick={() => exportKind('orders')}>
            {busy === 'orders' ? 'Preparing…' : 'Export orders'}
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={!!busy}
            onClick={() => exportKind('products')}
          >
            {busy === 'products' ? 'Preparing…' : 'Export products'}
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={!!busy}
            onClick={() => exportKind('contacts')}
          >
            {busy === 'contacts' ? 'Preparing…' : 'Export contacts'}
          </Button>
        </div>
      </section>

      {s ? (
        <div className="zg-admin-stats">
          <div className="zg-admin-stat">
            <strong>{s.orders}</strong>
            <span>Orders</span>
          </div>
          <div className="zg-admin-stat">
            <strong>{formatMoney(s.revenue, s.currency)}</strong>
            <span>Revenue</span>
          </div>
          <div className="zg-admin-stat">
            <strong>{formatMoney(Math.round(s.averageOrderValue), s.currency)}</strong>
            <span>Avg order</span>
          </div>
          <div className="zg-admin-stat">
            <strong>{s.products}</strong>
            <span>Products</span>
          </div>
          <div className="zg-admin-stat">
            <strong>{s.contacts}</strong>
            <span>Messages</span>
          </div>
          <div className="zg-admin-stat">
            <strong>{s.journal}</strong>
            <span>Blog posts</span>
          </div>
        </div>
      ) : null}

      <div className="zg-admin-dash-grid">
        <section className="zg-admin-card">
          <h2>Orders by status</h2>
          {!data || !Object.keys(data.byStatus).length ? (
            <p className="zg-admin-empty">No order data yet.</p>
          ) : (
            <div className="zg-admin-table-wrap">
              <table className="zg-admin-table">
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>Count</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(data.byStatus).map(([status, count]) => (
                    <tr key={status}>
                      <td>
                        <span className="zg-admin-badge">{status}</span>
                      </td>
                      <td>{count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="zg-admin-card">
          <h2>Top products</h2>
          {!data?.topProducts.length ? (
            <p className="zg-admin-empty">Sales appear after customers order.</p>
          ) : (
            <div className="zg-admin-table-wrap">
              <table className="zg-admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Qty</th>
                    <th>Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {data.topProducts.slice(0, 8).map((p) => (
                    <tr key={p.slug}>
                      <td>{p.name}</td>
                      <td>{p.qty}</td>
                      <td>{formatMoney(p.revenue, s?.currency || 'INR')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <section className="zg-admin-card">
        <h2>Daily sales</h2>
        {!data?.daily.length ? (
          <p className="zg-admin-empty">No daily sales recorded yet.</p>
        ) : (
          <div className="zg-admin-table-wrap">
            <table className="zg-admin-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Orders</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {[...data.daily].reverse().slice(0, 30).map((d) => (
                  <tr key={d.day}>
                    <td>{d.day}</td>
                    <td>{d.orders}</td>
                    <td>{formatMoney(d.revenue, s?.currency || 'INR')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

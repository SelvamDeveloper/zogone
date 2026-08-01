import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/admin';
import type { AdminStats, Order } from '../../types/admin';
import { paths } from '../../routes/paths';
import { formatMoney } from '../../utils/formatMoney';
import { getApiErrorMessage } from '../../utils/apiError';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([adminApi.stats(), adminApi.orders()])
      .then(([s, o]) => {
        setStats(s.data);
        setOrders(o.data.slice(0, 8));
      })
      .catch((err) => setError(getApiErrorMessage(err, 'Failed to load dashboard')));
  }, []);

  return (
    <div>
      <header className="zg-admin__top">
        <div>
          <h1>Dashboard</h1>
          <p>Complete control over catalog, drops, and orders.</p>
        </div>
        <div className="zg-admin-actions">
          <Link to={paths.adminProductNew} className="zg-btn zg-btn--primary zg-btn--md">
            Add product
          </Link>
          <Link to={paths.adminOrders} className="zg-btn zg-btn--ghost zg-btn--md">
            View orders
          </Link>
        </div>
      </header>

      {error ? <p className="zg-error">{error}</p> : null}

      {stats ? (
        <div className="zg-admin-stats">
          <div className="zg-admin-stat">
            <strong>{stats.orders}</strong>
            <span>Orders</span>
          </div>
          <div className="zg-admin-stat">
            <strong>{formatMoney(stats.revenue, stats.currency)}</strong>
            <span>Revenue</span>
          </div>
          <div className="zg-admin-stat">
            <strong>{stats.products}</strong>
            <span>Products</span>
          </div>
          <div className="zg-admin-stat">
            <strong>{stats.inStock}</strong>
            <span>In stock</span>
          </div>
          <div className="zg-admin-stat">
            <strong>{stats.collections}</strong>
            <span>Drops</span>
          </div>
          <div className="zg-admin-stat">
            <strong>{stats.journal}</strong>
            <span>Journal</span>
          </div>
        </div>
      ) : null}

      <section className="zg-admin-card">
        <h2>Recent orders</h2>
        {!orders.length ? (
          <p className="zg-admin-empty">No orders yet. They appear when customers checkout.</p>
        ) : (
          <div className="zg-admin-table-wrap">
            <table className="zg-admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Status</th>
                  <th>Total</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.number}</td>
                    <td>
                      {order.name}
                      <br />
                      <span style={{ color: 'var(--zg-stone)', fontSize: 12 }}>{order.email}</span>
                    </td>
                    <td>
                      <span className="zg-admin-badge">{order.status}</span>
                    </td>
                    <td>{formatMoney(order.total, order.currency)}</td>
                    <td>
                      <Link to={paths.adminOrder(order.id)}>Open</Link>
                    </td>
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

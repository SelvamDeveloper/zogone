import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Package, Settings, ShoppingBag } from 'lucide-react';
import { adminApi } from '../../api/admin';
import type { AdminStats, ContactMessage, Order } from '../../types/admin';
import { paths } from '../../routes/paths';
import { formatMoney } from '../../utils/formatMoney';
import { getApiErrorMessage } from '../../utils/apiError';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([adminApi.stats(), adminApi.orders(), adminApi.contacts({ status: 'new' })])
      .then(([s, o, c]) => {
        setStats(s.data);
        setOrders(o.data.slice(0, 8));
        setContacts(c.data.slice(0, 5));
      })
      .catch((err) => setError(getApiErrorMessage(err, 'Failed to load dashboard')));
  }, []);

  return (
    <div>
      <header className="zg-admin__top">
        <div>
          <h1>Dashboard</h1>
          <p>Quick view of orders, inbox, and catalog health.</p>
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

      <section className="zg-admin-quick" aria-label="Quick actions">
        <Link to={paths.adminOrders} className="zg-admin-quick__item">
          <ShoppingBag size={18} aria-hidden />
          <span>
            <strong>Orders</strong>
            <em>Confirm and ship</em>
          </span>
        </Link>
        <Link to={paths.adminContacts} className="zg-admin-quick__item">
          <Mail size={18} aria-hidden />
          <span>
            <strong>Contacts</strong>
            <em>
              {stats?.contactsNew
                ? `${stats.contactsNew} new message${stats.contactsNew === 1 ? '' : 's'}`
                : 'Inbox'}
            </em>
          </span>
        </Link>
        <Link to={paths.adminProducts} className="zg-admin-quick__item">
          <Package size={18} aria-hidden />
          <span>
            <strong>Products</strong>
            <em>Edit catalog</em>
          </span>
        </Link>
        <Link to={paths.adminSettings} className="zg-admin-quick__item">
          <Settings size={18} aria-hidden />
          <span>
            <strong>Settings</strong>
            <em>Promo & contact info</em>
          </span>
        </Link>
      </section>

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
            <strong>{stats.contactsNew ?? 0}</strong>
            <span>New messages</span>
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
        </div>
      ) : null}

      <div className="zg-admin-dash-grid">
        <section className="zg-admin-card">
          <div className="zg-admin-card__head">
            <h2>Recent orders</h2>
            <Link to={paths.adminOrders}>All orders</Link>
          </div>
          {!orders.length ? (
            <div className="zg-admin-empty zg-admin-empty--rich">
              <strong>No orders yet</strong>
              <p>They appear here when customers complete checkout.</p>
            </div>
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

        <section className="zg-admin-card">
          <div className="zg-admin-card__head">
            <h2>New messages</h2>
            <Link to={paths.adminContacts}>Inbox</Link>
          </div>
          {!contacts.length ? (
            <div className="zg-admin-empty zg-admin-empty--rich">
              <strong>Inbox is clear</strong>
              <p>New Contact page submissions show up here.</p>
            </div>
          ) : (
            <ul className="zg-admin-msg-list">
              {contacts.map((msg) => (
                <li key={msg.id}>
                  <Link to={paths.adminContacts}>
                    <strong>{msg.name}</strong>
                    <span>{msg.subject}</span>
                    <em>{new Date(msg.createdAt).toLocaleDateString()}</em>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

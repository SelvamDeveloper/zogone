import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/admin';
import type { Order, OrderStatus } from '../../types/admin';
import { paths } from '../../routes/paths';
import { formatMoney } from '../../utils/formatMoney';
import { getApiErrorMessage } from '../../utils/apiError';

const STATUSES: Array<OrderStatus | 'all'> = [
  'all',
  'pending',
  'confirmed',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState<OrderStatus | 'all'>('all');
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi
      .orders(status === 'all' ? undefined : status)
      .then((res) => setOrders(res.data))
      .catch((err) => setError(getApiErrorMessage(err, 'Failed to load orders')));
  }, [status]);

  return (
    <div>
      <header className="zg-admin__top">
        <div>
          <h1>Orders</h1>
          <p>Confirm, pack, ship, and cancel customer orders.</p>
        </div>
        <label>
          <span className="zg-sr-only">Filter status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value as OrderStatus | 'all')}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s === 'all' ? 'All statuses' : s}
              </option>
            ))}
          </select>
        </label>
      </header>

      {error ? <p className="zg-error">{error}</p> : null}

      <div className="zg-admin-card">
        <div className="zg-admin-table-wrap">
          <table className="zg-admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Status</th>
                <th>Total</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>{order.number}</td>
                  <td>{new Date(order.createdAt).toLocaleString()}</td>
                  <td>
                    {order.name}
                    <br />
                    <span style={{ color: 'var(--zg-stone)', fontSize: 12 }}>{order.email}</span>
                  </td>
                  <td>{order.items.reduce((n, i) => n + i.qty, 0)}</td>
                  <td>
                    <span className="zg-admin-badge">{order.status}</span>
                  </td>
                  <td>{formatMoney(order.total, order.currency)}</td>
                  <td>
                    <Link to={paths.adminOrder(order.id)}>Manage</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!orders.length ? <p className="zg-admin-empty">No orders for this filter.</p> : null}
        </div>
      </div>
    </div>
  );
}

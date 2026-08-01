import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { adminApi } from '../../api/admin';
import type { Order, OrderStatus } from '../../types/admin';
import { paths } from '../../routes/paths';
import { formatMoney } from '../../utils/formatMoney';
import { getApiErrorMessage } from '../../utils/apiError';
import { zgToast } from '../../utils/toast';
import Button from '../../components/zogone/Button';

const STATUSES: OrderStatus[] = [
  'pending',
  'confirmed',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
];

export default function AdminOrderDetailPage() {
  const { id = '' } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [status, setStatus] = useState<OrderStatus>('pending');
  const [tracking, setTracking] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    adminApi
      .order(id)
      .then(({ data }) => {
        setOrder(data);
        setStatus(data.status);
        setTracking(data.tracking || '');
        setNotes(data.notes || '');
      })
      .catch((err) => zgToast.error(getApiErrorMessage(err, 'Order not found')));
  }, [id]);

  async function onSave(e: FormEvent) {
    e.preventDefault();
    if (!order) return;
    setBusy(true);
    try {
      const { data } = await adminApi.updateOrder(order.id, { status, tracking, notes });
      setOrder(data);
      zgToast.success('Order updated');
    } catch (err) {
      zgToast.error(getApiErrorMessage(err, 'Update failed'));
    } finally {
      setBusy(false);
    }
  }

  if (!order) {
    return (
      <div>
        <Link to={paths.adminOrders}>← Orders</Link>
        <p className="zg-admin-empty">Loading order…</p>
      </div>
    );
  }

  return (
    <div>
      <header className="zg-admin__top">
        <div>
          <h1>{order.number}</h1>
          <p>
            Placed {new Date(order.createdAt).toLocaleString()} · updated{' '}
            {new Date(order.updatedAt).toLocaleString()}
          </p>
        </div>
        <Link to={paths.adminOrders}>← All orders</Link>
      </header>

      <div className="zg-admin-card">
        <h2>Customer</h2>
        <p>
          <strong>{order.name}</strong>
          <br />
          {order.email}
          <br />
          {order.phone || 'No phone'}
        </p>
        <p style={{ marginTop: 12 }}>
          {order.shipping.address}
          <br />
          {[order.shipping.city, order.shipping.state, order.shipping.pincode]
            .filter(Boolean)
            .join(', ') || 'No address provided'}
        </p>
      </div>

      <div className="zg-admin-card">
        <h2>Items</h2>
        <div className="zg-admin-table-wrap">
          <table className="zg-admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Variant</th>
                <th>Qty</th>
                <th>Line</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, i) => (
                <tr key={`${item.productId}-${i}`}>
                  <td>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <img src={item.image} alt="" />
                      <span>{item.name}</span>
                    </div>
                  </td>
                  <td>
                    {item.color} / {item.size}
                  </td>
                  <td>{item.qty}</td>
                  <td>{formatMoney(item.lineTotal, order.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ marginTop: 16 }}>
          <strong>Total: {formatMoney(order.total, order.currency)}</strong>
        </p>
      </div>

      <form className="zg-admin-card zg-admin-form" onSubmit={onSave}>
        <h2>Fulfillment</h2>
        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label>
          Tracking number
          <input value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="Optional" />
        </label>
        <label>
          Internal notes
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
        </label>
        <Button type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Update order'}
        </Button>
      </form>
    </div>
  );
}

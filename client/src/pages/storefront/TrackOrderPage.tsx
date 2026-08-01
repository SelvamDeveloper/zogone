import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ordersApi } from '../../api/client';
import type { Order } from '../../types/admin';
import Input from '../../components/zogone/Input';
import Button from '../../components/zogone/Button';
import { formatMoney } from '../../utils/formatMoney';
import { getApiErrorMessage } from '../../utils/apiError';
import { zgToast } from '../../utils/toast';
import './ContentPages.css';

export default function TrackOrderPage() {
  const [params] = useSearchParams();
  const [orderId, setOrderId] = useState(params.get('orderId') || '');
  const [email, setEmail] = useState(params.get('email') || '');
  const [order, setOrder] = useState<Partial<Order> | null>(null);
  const [busy, setBusy] = useState(false);

  async function track(id = orderId, mail = email) {
    setBusy(true);
    try {
      const { data } = await ordersApi.track(id.trim(), mail.trim());
      setOrder(data);
    } catch (err) {
      setOrder(null);
      zgToast.error(getApiErrorMessage(err, 'Order not found'));
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const id = params.get('orderId');
    const mail = params.get('email');
    if (id && mail) void track(id, mail);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void track();
  }

  return (
    <div className="zg-content zg-container" style={{ maxWidth: 560 }}>
      <p className="zg-breadcrumb">Home / Track Order</p>
      <h1>Track order</h1>
      <p>Enter your order ID and email to check status.</p>
      <form className="zg-form" onSubmit={onSubmit} style={{ marginTop: 24 }}>
        <Input
          label="Order ID"
          name="orderId"
          required
          value={orderId}
          onChange={(e) => setOrderId(e.target.value)}
          placeholder="ZG-123456"
        />
        <Input
          label="Email"
          type="email"
          name="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Button type="submit" disabled={busy}>
          {busy ? 'Checking…' : 'Track'}
        </Button>
      </form>

      {order ? (
        <div style={{ marginTop: 32 }}>
          <h2 style={{ fontSize: 20, marginBottom: 8 }}>{order.number}</h2>
          <p>
            Status: <strong style={{ textTransform: 'uppercase' }}>{order.status}</strong>
          </p>
          {order.total != null ? <p>Total: {formatMoney(order.total, order.currency)}</p> : null}
          {order.createdAt ? <p>Placed: {new Date(order.createdAt).toLocaleString()}</p> : null}
          {order.items?.length ? (
            <ul style={{ marginTop: 16, paddingLeft: 18 }}>
              {order.items.map((item, i) => (
                <li key={`${item.slug}-${i}`}>
                  {item.name} × {item.qty} ({item.color}/{item.size})
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

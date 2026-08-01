import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ordersApi } from '../../api/client';
import { useCart } from '../../context/CartContext';
import { paths } from '../../routes/paths';
import { formatMoney } from '../../utils/formatMoney';
import { getApiErrorMessage } from '../../utils/apiError';
import { zgToast } from '../../utils/toast';
import Button from '../../components/zogone/Button';
import Input from '../../components/zogone/Input';
import EmptyState from '../../components/ui/EmptyState';
import './CartPage.css';
import './ContentPages.css';

export default function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    notes: '',
  });

  if (!items.length) {
    return (
      <div className="zg-container">
        <EmptyState
          title="Nothing to checkout"
          description="Add a piece from the shop first."
          actionLabel="Shop Drop 01"
          onAction={() => navigate(paths.shop)}
        />
      </div>
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await ordersApi.create({
        ...form,
        items: items.map((item) => ({
          productId: item.productId,
          slug: item.slug,
          qty: item.qty,
          size: item.size,
          color: item.color,
        })),
      });
      clear();
      zgToast.success(`Order ${data.number} placed`);
      navigate(`${paths.trackOrder}?orderId=${encodeURIComponent(data.number)}&email=${encodeURIComponent(data.email)}`);
    } catch (err) {
      zgToast.error(getApiErrorMessage(err, 'Checkout failed'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="zg-cart zg-container">
      <h1>Checkout</h1>
      <div className="zg-cart__layout">
        <form className="zg-form" onSubmit={onSubmit}>
          <Input
            label="Full name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            label="Email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Input
            label="Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
          <Input
            label="City"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
          />
          <Input
            label="State"
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
          />
          <Input
            label="PIN code"
            value={form.pincode}
            onChange={(e) => setForm({ ...form, pincode: e.target.value })}
          />
          <Input
            label="Order notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <Button type="submit" size="lg" disabled={busy}>
            {busy ? 'Placing order…' : 'Place order'}
          </Button>
        </form>

        <aside className="zg-cart__summary">
          <h2>Order summary</h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 16px', display: 'grid', gap: 10 }}>
            {items.map((item) => (
              <li key={`${item.productId}-${item.size}-${item.color}`}>
                {item.name} × {item.qty}
                <br />
                <span style={{ color: 'var(--zg-stone)', fontSize: 13 }}>
                  {item.color} / {item.size} · {formatMoney(item.price * item.qty)}
                </span>
              </li>
            ))}
          </ul>
          <p>
            <span>Subtotal</span>
            <strong>{formatMoney(subtotal)}</strong>
          </p>
          <p className="zg-cart__note">Payment capture can be added later — order is recorded for admin fulfillment.</p>
          <Link to={paths.cart}>
            <Button variant="ghost" size="lg">
              Back to cart
            </Button>
          </Link>
        </aside>
      </div>
    </div>
  );
}

import { Link, useNavigate } from 'react-router-dom';
import { paths } from '../../routes/paths';
import { useCart, cartItemKey } from '../../context/CartContext';
import { formatMoney } from '../../utils/formatMoney';
import Button from '../../components/zogone/Button';
import EmptyState from '../../components/ui/EmptyState';
import './CartPage.css';

export default function CartPage() {
  const { items, subtotal, updateQty, removeItem } = useCart();
  const navigate = useNavigate();

  if (!items.length) {
    return (
      <div className="zg-container">
        <EmptyState
          title="Your cart is empty"
          description="Browse Drop 01 and add a numbered piece."
          actionLabel="Continue shopping"
          onAction={() => navigate(paths.shop)}
        />
      </div>
    );
  }

  return (
    <div className="zg-cart zg-container">
      <h1>Your cart</h1>
      <div className="zg-cart__layout">
        <ul className="zg-cart__list">
          {items.map((item) => {
            const key = cartItemKey(item);
            return (
              <li key={key} className="zg-cart__row">
                <img src={item.image} alt="" />
                <div>
                  <Link to={paths.product(item.slug)}>
                    <h2>{item.name}</h2>
                  </Link>
                  <p>
                    {item.color} / {item.size}
                  </p>
                  <p>{formatMoney(item.price)}</p>
                  <div className="zg-cart__qty">
                    <label htmlFor={`qty-${key}`} className="zg-sr-only">
                      Quantity for {item.name}
                    </label>
                    <input
                      id={`qty-${key}`}
                      type="number"
                      min={1}
                      value={item.qty}
                      onChange={(e) => updateQty(key, Number(e.target.value) || 1)}
                    />
                    <Button variant="text" onClick={() => removeItem(key)}>
                      Remove
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <aside className="zg-cart__summary">
          <h2>Order summary</h2>
          <p>
            <span>Subtotal</span>
            <strong>{formatMoney(subtotal)}</strong>
          </p>
          <p className="zg-cart__note">Shipping and taxes calculated at checkout.</p>
          <Button size="lg" onClick={() => navigate(paths.checkout)}>
            Proceed to checkout
          </Button>
          <Link to={paths.shop}>
            <Button variant="ghost" size="lg">
              Continue shopping
            </Button>
          </Link>
        </aside>
      </div>
    </div>
  );
}

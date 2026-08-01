import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/admin';
import type { Product } from '../../types/admin';
import { paths } from '../../routes/paths';
import { formatMoney } from '../../utils/formatMoney';
import { getApiErrorMessage } from '../../utils/apiError';
import { zgToast } from '../../utils/toast';
import Button from '../../components/zogone/Button';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState('');

  async function load() {
    try {
      const { data } = await adminApi.products();
      setProducts(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load products'));
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function onDelete(id: string, name: string) {
    if (!window.confirm(`Delete “${name}”?`)) return;
    try {
      await adminApi.deleteProduct(id);
      zgToast.success('Product deleted');
      void load();
    } catch (err) {
      zgToast.error(getApiErrorMessage(err, 'Delete failed'));
    }
  }

  return (
    <div>
      <header className="zg-admin__top">
        <div>
          <h1>Products</h1>
          <p>Create, edit, stock, and retire pieces in the catalog.</p>
        </div>
        <Link to={paths.adminProductNew} className="zg-btn zg-btn--primary zg-btn--md">
          Add product
        </Link>
      </header>

      {error ? <p className="zg-error">{error}</p> : null}

      <div className="zg-admin-card">
        <div className="zg-admin-table-wrap">
          <table className="zg-admin-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <img src={p.images[0]?.url} alt="" />
                  </td>
                  <td>
                    <strong>{p.name}</strong>
                    <br />
                    <span style={{ color: 'var(--zg-stone)', fontSize: 12 }}>{p.edition}</span>
                  </td>
                  <td>{p.category}</td>
                  <td>{formatMoney(p.price, p.currency)}</td>
                  <td>
                    <span className={`zg-admin-badge${p.inStock ? ' zg-admin-badge--ok' : ' zg-admin-badge--danger'}`}>
                      {p.inStock ? 'In stock' : 'Sold out'}
                    </span>
                  </td>
                  <td>
                    <div className="zg-admin-actions">
                      <Link to={paths.adminProductEdit(p.id)}>Edit</Link>
                      <Button variant="text" onClick={() => onDelete(p.id, p.name)}>
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!products.length ? <p className="zg-admin-empty">No products yet.</p> : null}
        </div>
      </div>
    </div>
  );
}

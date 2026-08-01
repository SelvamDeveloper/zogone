import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { catalogApi } from '../../api/client';
import type { Product } from '../../types/catalog';
import { getApiErrorMessage } from '../../utils/apiError';
import ProductCard from '../../components/storefront/ProductCard';
import { ProductGridSkeleton } from '../../components/ui/Skeleton';
import EmptyState from '../../components/ui/EmptyState';
import { useCms } from '../../hooks/useCms';
import './ShopPage.css';

type SortKey = 'default' | 'price-asc' | 'price-desc' | 'name';

export default function ShopPage() {
  const cms = useCms();
  const [params] = useSearchParams();
  const q = (params.get('q') || '').trim().toLowerCase();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sort, setSort] = useState<SortKey>('default');
  const [category, setCategory] = useState('all');
  const layout = cms.productLayout;
  const gridClass = `zg-product-grid zg-product-grid--${layout.shopGridColumns}`;

  useEffect(() => {
    let alive = true;
    catalogApi
      .products()
      .then((res) => {
        if (alive) setProducts(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        if (alive) setError(getApiErrorMessage(err, 'Unable to load shop'));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const categories = useMemo(
    () => ['all', ...Array.from(new Set(products.map((p) => p.category)))],
    [products],
  );

  const filtered = useMemo(() => {
    let list = [...products];
    if (category !== 'all') list = list.filter((p) => p.category === category);
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.tags.some((t) => t.includes(q)),
      );
    }
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, category, q, sort]);

  return (
    <div className="zg-shop zg-container">
      <header className="zg-page-header">
        <p className="zg-breadcrumb">Home / Shop</p>
        <h1>Shop Drop 01</h1>
        <p>{filtered.length} numbered pieces{q ? ` for “${q}”` : ''}</p>
      </header>

      <div className="zg-shop__toolbar">
        <label>
          <span className="zg-sr-only">Filter by category</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'all' ? 'All categories' : c}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="zg-sr-only">Sort products</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
            <option value="default">Default sorting</option>
            <option value="name">Sort by name</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </label>
      </div>

      {loading ? <ProductGridSkeleton count={3} /> : null}
      {error ? <p className="zg-error">{error}</p> : null}
      {!loading && !error && filtered.length === 0 ? (
        <EmptyState
          title="No pieces found"
          description="Try another search or browse the full drop."
        />
      ) : null}
      {!loading && !error && filtered.length > 0 ? (
        <div className={gridClass}>
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} layout={layout} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

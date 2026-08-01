import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { catalogApi } from '../../api/client';
import type { Product } from '../../types/catalog';
import { getApiErrorMessage } from '../../utils/apiError';
import { formatMoney } from '../../utils/formatMoney';
import { paths } from '../../routes/paths';
import { useCart } from '../../context/CartContext';
import Button from '../../components/zogone/Button';
import ProductCard from '../../components/storefront/ProductCard';
import { Skeleton } from '../../components/ui/Skeleton';
import './ProductPage.css';

export default function ProductPage() {
  const { slug = '' } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [color, setColor] = useState('');
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError('');
    Promise.all([catalogApi.product(slug), catalogApi.products()])
      .then(([p, all]) => {
        if (!alive) return;
        setProduct(p.data);
        setColor(p.data.colors[0] || '');
        setSize(p.data.sizes[0] || '');
        setActiveImage(0);
        setRelated(all.data.filter((item) => item.slug !== slug).slice(0, 3));
      })
      .catch((err) => {
        if (alive) setError(getApiErrorMessage(err, 'Product not found'));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="zg-container zg-pdp">
        <Skeleton className="zg-skeleton--pdp" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="zg-container zg-pdp">
        <p className="zg-error">{error || 'Product not found'}</p>
        <Link to={paths.shop}>Back to shop</Link>
      </div>
    );
  }

  const image = product.images[activeImage] || product.images[0];

  return (
    <div className="zg-pdp">
      <div className="zg-container">
        <p className="zg-breadcrumb">
          <Link to={paths.home}>Home</Link> / <Link to={paths.shop}>Shop</Link> / {product.name}
        </p>

        <div className="zg-pdp__grid">
          <div className="zg-pdp__gallery">
            <div className="zg-pdp__main">
              <img src={image.url} alt={image.alt} />
            </div>
            {product.images.length > 1 ? (
              <div className="zg-pdp__thumbs">
                {product.images.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    className={idx === activeImage ? 'is-active' : undefined}
                    onClick={() => setActiveImage(idx)}
                    aria-label={`View image ${idx + 1}`}
                  >
                    <img src={img.url} alt="" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="zg-pdp__buy">
            <p className="zg-product-card__meta">{product.edition || product.category}</p>
            <h1>{product.name}</h1>
            <p className="zg-pdp__price">
              {formatMoney(product.price, product.currency)}
              {product.compareAtPrice ? (
                <s>{formatMoney(product.compareAtPrice, product.currency)}</s>
              ) : null}
            </p>
            <p className="zg-pdp__short">{product.shortDescription}</p>

            <fieldset className="zg-pdp__field">
              <legend>Color</legend>
              <div className="zg-pdp__options">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={c === color ? 'is-active' : undefined}
                    onClick={() => setColor(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="zg-pdp__field">
              <legend>Size</legend>
              <div className="zg-pdp__options">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={s === size ? 'is-active' : undefined}
                    onClick={() => setSize(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="zg-pdp__qty">
              <label htmlFor="qty">Qty</label>
              <input
                id="qty"
                type="number"
                min={1}
                max={10}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
              />
            </div>

            <div className="zg-pdp__actions">
              <Button
                size="lg"
                onClick={() =>
                  addItem(
                    {
                      productId: product.id,
                      slug: product.slug,
                      name: product.name,
                      price: product.price,
                      image: product.images[0].url,
                      color,
                      size,
                    },
                    qty,
                  )
                }
              >
                Add to cart
              </Button>
              <Button size="lg" variant="secondary">
                Buy it now
              </Button>
            </div>

            <ul className="zg-trust">
              <li>Free Shipping</li>
              <li>1 Year Warranty</li>
              <li>Secure payment</li>
              <li>7 Days Return</li>
            </ul>
          </div>
        </div>

        <section className="zg-pdp__details">
          <h2>Description</h2>
          <p>{product.description}</p>
          <ul>
            {product.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>

        {related.length ? (
          <section className="zg-pdp__related">
            <h2>Related products</h2>
            <div className="zg-product-grid">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}

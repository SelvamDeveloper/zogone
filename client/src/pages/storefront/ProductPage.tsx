import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { catalogApi } from '../../api/client';
import type { Product } from '../../types/catalog';
import { getApiErrorMessage } from '../../utils/apiError';
import { formatMoney } from '../../utils/formatMoney';
import { paths } from '../../routes/paths';
import { useCart } from '../../context/CartContext';
import Button from '../../components/zogone/Button';
import ProductCard from '../../components/storefront/ProductCard';
import { Skeleton } from '../../components/ui/Skeleton';
import { PRODUCT_COPY, SITE } from '../../content/site';
import './ProductPage.css';

export default function ProductPage() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [color, setColor] = useState('');
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [detailTab, setDetailTab] = useState<'story' | 'craft' | 'care'>('story');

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
  const savings =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? product.compareAtPrice - product.price
      : 0;

  function cartPayload() {
    return {
      productId: product!.id,
      slug: product!.slug,
      name: product!.name,
      price: product!.price,
      image: product!.images[0].url,
      color,
      size,
    };
  }

  function onAdd() {
    addItem(cartPayload(), qty);
  }

  function onBuyNow() {
    addItem(cartPayload(), qty);
    navigate(paths.checkout);
  }

  return (
    <div className="zg-pdp">
      <div className="zg-pdp__stage">
        <div className="zg-container zg-pdp__stage-inner">
          <p className="zg-breadcrumb">
            <Link to={paths.home}>Home</Link> / <Link to={paths.shop}>Shop</Link> / {product.name}
          </p>

          <div className="zg-pdp__grid">
            <div className="zg-pdp__gallery">
              <div className="zg-pdp__main" key={image.url}>
                <img src={image.url} alt={image.alt || product.name} />
                {product.compareAtPrice ? (
                  <span className="zg-pdp__limited">Limited edition</span>
                ) : null}
              </div>
              {product.images.length > 1 ? (
                <div className="zg-pdp__thumbs" role="list">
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
              <p className="zg-pdp__brand">{SITE.name}</p>
              <p className="zg-pdp__edition">{product.edition || product.category}</p>
              <h1>{product.name}</h1>
              <p className="zg-pdp__price">
                <span>{formatMoney(product.price, product.currency)}</span>
                {product.compareAtPrice ? (
                  <s>{formatMoney(product.compareAtPrice, product.currency)}</s>
                ) : null}
                {savings ? (
                  <em>Save {formatMoney(savings, product.currency)}</em>
                ) : null}
              </p>
              <p className="zg-pdp__short">{product.shortDescription || PRODUCT_COPY.short}</p>

              {!product.inStock ? (
                <p className="zg-pdp__soldout">Sold out — this edition has closed.</p>
              ) : (
                <p className="zg-pdp__scarcity">Numbered piece · When the drop closes, it closes.</p>
              )}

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
                <div className="zg-pdp__qty-ctrl">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                  >
                    −
                  </button>
                  <input
                    id="qty"
                    type="number"
                    min={1}
                    max={10}
                    value={qty}
                    onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                  />
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((q) => Math.min(10, q + 1))}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="zg-pdp__actions">
                <Button size="lg" disabled={!product.inStock} onClick={onAdd}>
                  Add to cart
                </Button>
                <Button
                  size="lg"
                  variant="secondary"
                  disabled={!product.inStock}
                  onClick={onBuyNow}
                >
                  Buy it now
                </Button>
              </div>

              <ul className="zg-trust">
                {(PRODUCT_COPY.trust || []).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <section className="zg-pdp__storyband" aria-label="Product details">
        <div className="zg-container">
          <div className="zg-pdp__tabs" role="tablist">
            {(
              [
                ['story', 'The piece'],
                ['craft', 'Craft & materials'],
                ['care', 'Care'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={detailTab === id}
                className={detailTab === id ? 'is-active' : undefined}
                onClick={() => setDetailTab(id)}
              >
                {label}
              </button>
            ))}
          </div>

          {detailTab === 'story' ? (
            <div className="zg-pdp__panel">
              <h2>Quiet rarity. Modern craft.</h2>
              <p>{product.description || product.shortDescription || PRODUCT_COPY.short}</p>
            </div>
          ) : null}

          {detailTab === 'craft' ? (
            <div className="zg-pdp__panel">
              <h2>Built for the long hold</h2>
              <ul className="zg-pdp__features">
                {(product.features?.length ? product.features : PRODUCT_COPY.features).map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {detailTab === 'care' ? (
            <div className="zg-pdp__panel">
              <h2>Care</h2>
              <p>
                Turn inside out. Cold wash, gentle cycle. Hang dry. Avoid bleach and harsh detergents —
                the art is already in the cloth.
              </p>
            </div>
          ) : null}
        </div>
      </section>

      {related.length ? (
        <section className="zg-pdp__related zg-container">
          <div className="zg-pdp__related-head">
            <p className="zg-pdp__brand">Also in the drop</p>
            <h2>More numbered pieces</h2>
          </div>
          <div className="zg-product-grid zg-product-grid--3">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

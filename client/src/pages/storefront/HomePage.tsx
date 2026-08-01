import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { catalogApi } from '../../api/client';
import type { Product } from '../../types/catalog';
import { getApiErrorMessage } from '../../utils/apiError';
import { paths } from '../../routes/paths';
import ProductCard from '../../components/storefront/ProductCard';
import { ProductGridSkeleton } from '../../components/ui/Skeleton';
import {
  BANNER_PAIR,
  HERO_SLIDES,
  JOURNAL,
  PROMO_TILES,
  REVIEWS,
  SITE,
} from '../../content/site';
import './HomePage.css';

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [slide, setSlide] = useState(0);
  const [tab, setTab] = useState<'New Arrivals' | 'Featured' | 'Best Seller'>('New Arrivals');

  useEffect(() => {
    let alive = true;
    catalogApi
      .products()
      .then((p) => {
        if (alive) setProducts(Array.isArray(p.data) ? p.data : []);
      })
      .catch((err) => {
        if (alive) setError(getApiErrorMessage(err, 'Unable to load catalog'));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSlide((s) => (s + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, []);

  const current = HERO_SLIDES[slide];

  return (
    <div className="zg-home">
      <section className="zg-hero" aria-roledescription="carousel" aria-label="Promotions">
        {HERO_SLIDES.map((item, idx) => (
          <div
            key={item.id}
            className={`zg-hero__slide${idx === slide ? ' is-active' : ''}`}
            aria-hidden={idx !== slide}
          >
            <img src={item.image} alt="" />
          </div>
        ))}
        <div className="zg-hero__content zg-container">
          <h2 className="zg-hero__title">{current.title}</h2>
          <p className="zg-hero__subtitle">{current.subtitle}</p>
          <Link to={paths.shop} className="zg-hero__cta">
            {current.cta}
          </Link>
        </div>
        <div className="zg-hero__dots" role="tablist" aria-label="Slides">
          {HERO_SLIDES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === slide}
              aria-label={`Go to slide ${idx + 1}`}
              className={idx === slide ? 'is-active' : undefined}
              onClick={() => setSlide(idx)}
            />
          ))}
        </div>
      </section>

      <section className="zg-section zg-container">
        <div className="zg-tiles">
          {PROMO_TILES.map((tile) => (
            <Link key={tile.title} to={paths.shop} className="zg-tile">
              <img src={tile.image} alt={tile.title} />
              <div className="zg-tile__copy">
                <p className="zg-tile__eyebrow">{tile.eyebrow}</p>
                <h3>{tile.title}</h3>
                <span>{tile.cta}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="zg-section zg-container">
        <div className="zg-section__head zg-section__head--center">
          <p className="zg-section__eyebrow">Drop 01</p>
          <h2>Limited Collection</h2>
          <p className="zg-section__sub">Numbered bleach-art pieces — when a drop closes, it closes.</p>
        </div>
        {loading ? <ProductGridSkeleton count={2} /> : null}
        {error ? <p className="zg-error">{error}</p> : null}
        {!loading && !error ? (
          <div className="zg-product-grid zg-product-grid--2">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : null}
      </section>

      <section className="zg-section zg-container">
        <div className="zg-section__head zg-section__head--center">
          <h2>New Arrivals</h2>
          <p className="zg-section__sub">Fresh from the current drop.</p>
        </div>
        {!loading && !error ? (
          <div className="zg-product-grid zg-product-grid--2">
            {products.map((product) => (
              <ProductCard key={`new-${product.id}`} product={product} />
            ))}
          </div>
        ) : null}
      </section>

      <section className="zg-banner-pair zg-container">
        {BANNER_PAIR.map((banner) => (
          <Link key={banner.title} to={paths.shop} className="zg-banner">
            <img src={banner.image} alt={banner.title} loading="lazy" />
            <div>
              <h3>{banner.title}</h3>
              <span>{banner.cta}</span>
            </div>
          </Link>
        ))}
      </section>

      <section className="zg-section zg-container">
        <div className="zg-section__head zg-section__head--center">
          <h2>Featured Pieces</h2>
          <ul className="zg-tabs" role="tablist">
            {(['New Arrivals', 'Featured', 'Best Seller'] as const).map((label) => (
              <li key={label}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === label}
                  className={tab === label ? 'is-active' : undefined}
                  onClick={() => setTab(label)}
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </div>
        {!loading && !error ? (
          <div className="zg-product-grid zg-product-grid--2">
            {products.map((product) => (
              <ProductCard key={`${tab}-${product.id}`} product={product} />
            ))}
          </div>
        ) : null}
      </section>

      <section className="zg-section zg-section--review">
        <div className="zg-container zg-section__head zg-section__head--center">
          <h2>From collectors</h2>
          <blockquote className="zg-review">
            <p>“{REVIEWS[0].quote}”</p>
          </blockquote>
        </div>
      </section>

      <section className="zg-section zg-container">
        <div className="zg-section__head zg-section__head--center">
          <h2>Drop notes</h2>
          <p className="zg-section__sub">Craft, materials, and the lore behind each release.</p>
        </div>
        <div className="zg-journal-grid">
          {JOURNAL.map((post) => (
            <article key={post.id} className="zg-journal-card">
              <img src={post.image} alt="" loading="lazy" />
              <p className="zg-product-card__meta">
                {post.category} · {SITE.name} · {post.date}
              </p>
              <h3>{post.title}</h3>
              <span className="zg-journal-card__link">Continue Reading</span>
            </article>
          ))}
        </div>
      </section>

      <section className="zg-section zg-container zg-instagram">
        <h2>@zogonedotcom</h2>
        <p className="zg-section__sub">Drops, process, and quiet details — on Instagram.</p>
        <a href={SITE.instagram} target="_blank" rel="noreferrer" className="zg-text-link">
          Follow
        </a>
      </section>
    </div>
  );
}

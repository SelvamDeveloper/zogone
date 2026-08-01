import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { catalogApi } from '../../api/client';
import type { JournalPost, Product } from '../../types/catalog';
import { getApiErrorMessage } from '../../utils/apiError';
import { paths } from '../../routes/paths';
import ProductCard from '../../components/storefront/ProductCard';
import { ProductGridSkeleton } from '../../components/ui/Skeleton';
import { useCms } from '../../hooks/useCms';
import { SITE } from '../../content/site';
import './HomePage.css';

export default function HomePage() {
  const cms = useCms();
  const [products, setProducts] = useState<Product[]>([]);
  const [journal, setJournal] = useState<JournalPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [slide, setSlide] = useState(0);
  const [tab, setTab] = useState<'New Arrivals' | 'Featured' | 'Best Seller'>('New Arrivals');

  const heroSlides = cms.heroSlides?.length ? cms.heroSlides : [];
  const layout = cms.productLayout;
  const gridClass = `zg-product-grid zg-product-grid--${layout.homeGridColumns}`;

  useEffect(() => {
    let alive = true;
    Promise.all([catalogApi.products(), catalogApi.journal()])
      .then(([p, j]) => {
        if (!alive) return;
        setProducts(Array.isArray(p.data) ? p.data : []);
        setJournal(Array.isArray(j.data) ? j.data : []);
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
    if (!heroSlides.length) return;
    const id = window.setInterval(() => {
      setSlide((s) => (s + 1) % heroSlides.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, [heroSlides.length]);

  const current = heroSlides[slide] || heroSlides[0];
  const sections = cms.sections;

  return (
    <div className="zg-home">
      {current ? (
        <section className="zg-hero" aria-roledescription="carousel" aria-label="Promotions">
          {heroSlides.map((item, idx) => (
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
            <Link to={current.link || paths.shop} className="zg-hero__cta">
              {current.cta}
            </Link>
          </div>
          <div className="zg-hero__dots" role="tablist" aria-label="Slides">
            {heroSlides.map((item, idx) => (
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
      ) : null}

      <section className="zg-section zg-container">
        <div className="zg-tiles">
          {cms.promoTiles.map((tile) => (
            <Link key={tile.id} to={tile.link || paths.shop} className="zg-tile">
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
          <p className="zg-section__eyebrow">{sections.limitedEyebrow}</p>
          <h2>{sections.limitedTitle}</h2>
          <p className="zg-section__sub">{sections.limitedSub}</p>
        </div>
        {loading ? <ProductGridSkeleton count={2} /> : null}
        {error ? <p className="zg-error">{error}</p> : null}
        {!loading && !error ? (
          <div className={gridClass}>
            {products.map((product) => (
              <ProductCard key={product.id} product={product} layout={layout} />
            ))}
          </div>
        ) : null}
      </section>

      <section className="zg-section zg-container">
        <div className="zg-section__head zg-section__head--center">
          <h2>{sections.arrivalsTitle}</h2>
          <p className="zg-section__sub">{sections.arrivalsSub}</p>
        </div>
        {!loading && !error ? (
          <div className={gridClass}>
            {products.map((product) => (
              <ProductCard key={`new-${product.id}`} product={product} layout={layout} />
            ))}
          </div>
        ) : null}
      </section>

      <section className="zg-banner-pair zg-container">
        {cms.bannerPair.map((banner) => (
          <Link key={banner.id} to={banner.link || paths.shop} className="zg-banner">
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
          <h2>{sections.featuredTitle}</h2>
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
          <div className={gridClass}>
            {products.map((product) => (
              <ProductCard key={`${tab}-${product.id}`} product={product} layout={layout} />
            ))}
          </div>
        ) : null}
      </section>

      <section className="zg-section zg-section--review">
        <div className="zg-container zg-section__head zg-section__head--center">
          <h2>From collectors</h2>
          <blockquote className="zg-review">
            <p>“{sections.reviewQuote}”</p>
          </blockquote>
        </div>
      </section>

      <section className="zg-section zg-container">
        <div className="zg-section__head zg-section__head--center">
          <h2>{sections.journalTitle}</h2>
          <p className="zg-section__sub">{sections.journalSub}</p>
        </div>
        <div className="zg-journal-grid">
          {journal.map((post) => (
            <article key={post.id} className="zg-journal-card">
              <Link to={paths.journalPost(post.slug)}>
                <img src={post.image} alt="" loading="lazy" />
              </Link>
              <p className="zg-product-card__meta">
                {post.category} · {SITE.name} · {post.date}
              </p>
              <h3>
                <Link to={paths.journalPost(post.slug)}>{post.title}</Link>
              </h3>
              <Link to={paths.journalPost(post.slug)} className="zg-journal-card__link">
                Continue Reading
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="zg-section zg-container zg-instagram">
        <h2>{sections.instagramHandle}</h2>
        <p className="zg-section__sub">{sections.instagramSub}</p>
        <a href={SITE.instagram} target="_blank" rel="noreferrer" className="zg-text-link">
          Follow
        </a>
      </section>
    </div>
  );
}

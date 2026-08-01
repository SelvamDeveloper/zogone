import { useState, type FormEvent } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, Heart, MapPin, Menu, Phone, Search, ShoppingBag, User, X } from 'lucide-react';
import { paths } from '../../routes/paths';
import { useCart } from '../../context/CartContext';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import { ASSETS, CATEGORIES_MENU } from '../../content/site';
import './Navbar.css';

const NAV = [
  { to: paths.home, label: 'Home' },
  { to: paths.contact, label: 'Contact' },
  { to: paths.about, label: 'About Us' },
  { to: paths.shop, label: 'Shop' },
];

export default function Navbar() {
  const { count } = useCart();
  const settings = useSiteSettings();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [catsOpen, setCatsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const promo = settings.promoBar.includes('Shop Now!')
    ? settings.promoBar.replace('Shop Now!', '').trim()
    : settings.promoBar;

  function onSearch(e: FormEvent) {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `${paths.shop}?q=${encodeURIComponent(q)}` : paths.shop);
    setOpen(false);
  }

  return (
    <header className="zg-header">
      <div className="zg-promo" role="region" aria-label="Announcement">
        <p>
          {promo} <Link to={paths.shop}>Shop Now!</Link>
        </p>
      </div>

      <div className="zg-header__bar zg-container">
        <button
          type="button"
          className="zg-icon-btn zg-header__menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>

        <form className="zg-header__search" onSubmit={onSearch} role="search">
          <label className="zg-sr-only" htmlFor="site-search">
            Search products
          </label>
          <input
            id="site-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products"
          />
          <button type="submit" className="zg-icon-btn" aria-label="Search">
            <Search size={16} />
          </button>
        </form>

        <Link to={paths.home} className="zg-logo" aria-label="ZOGONE home">
          <img src={ASSETS.logo} alt="ZOGONE" width={90} height={90} />
        </Link>

        <div className="zg-header__utils">
          <Link to={paths.signIn} className="zg-util" aria-label="Sign In">
            <User size={20} />
            <span>Sign In</span>
          </Link>
          <Link to={paths.wishlist} className="zg-icon-btn" aria-label="Wishlist, 0 items">
            <Heart size={20} />
            <span className="zg-cart-count" aria-hidden="true">
              0
            </span>
          </Link>
          <Link
            to={paths.cart}
            className="zg-icon-btn zg-icon-btn--cart"
            aria-label={`Cart, ${count} items`}
          >
            <ShoppingBag size={20} />
            <span className="zg-cart-count" aria-hidden="true">
              {count}
            </span>
          </Link>
        </div>
      </div>

      <div className="zg-nav-row zg-container">
        <div className="zg-cats">
          <button
            type="button"
            className="zg-cats__btn"
            aria-expanded={catsOpen}
            onClick={() => setCatsOpen((v) => !v)}
          >
            <Menu size={16} aria-hidden="true" />
            Browse Categories
            <ChevronDown size={14} aria-hidden="true" />
          </button>
          {catsOpen ? (
            <ul className="zg-cats__menu">
              {CATEGORIES_MENU.map((item) => (
                <li key={item.label}>
                  <Link to={item.href} onClick={() => setCatsOpen(false)}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <nav className="zg-nav" aria-label="Primary">
          <ul className="zg-nav__list">
            {NAV.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) => (isActive ? 'is-active' : undefined)}
                  end={item.to === paths.home}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="zg-nav-meta">
          <a href={`tel:${settings.contactPhone}`} className="zg-nav-meta__item">
            <Phone size={14} aria-hidden="true" />
            {settings.contactPhone}
          </a>
          <Link to={paths.trackOrder} className="zg-nav-meta__item">
            <MapPin size={14} aria-hidden="true" />
            Track Order
          </Link>
        </div>
      </div>

      {open ? (
        <div className="zg-mobile-nav" role="dialog" aria-label="Mobile menu">
          <ul>
            {NAV.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} onClick={() => setOpen(false)} end={item.to === paths.home}>
                  {item.label}
                </NavLink>
              </li>
            ))}
            <li>
              <Link to={paths.trackOrder} onClick={() => setOpen(false)}>
                Track Order
              </Link>
            </li>
          </ul>
          <p className="zg-mobile-nav__phone">
            <a href={`tel:${settings.contactPhone}`}>{settings.contactPhone}</a>
          </p>
        </div>
      ) : null}
    </header>
  );
}

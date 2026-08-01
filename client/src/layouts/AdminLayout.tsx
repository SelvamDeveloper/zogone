import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  LayoutDashboard,
  Layers,
  Mail,
  Menu,
  Package,
  PanelsTopLeft,
  Settings,
  ShoppingBag,
  Tags,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { adminApi } from '../api/admin';
import { paths } from '../routes/paths';
import '../styles/admin.css';

const NAV = [
  {
    group: 'Overview',
    items: [{ to: paths.adminHome, label: 'Dashboard', end: true, icon: LayoutDashboard }],
  },
  {
    group: 'Sell',
    items: [
      { to: paths.adminOrders, label: 'Orders', icon: ShoppingBag },
      { to: paths.adminContacts, label: 'Contacts', icon: Mail, badgeKey: 'contacts' as const },
      { to: paths.adminReports, label: 'Reports', icon: BarChart3 },
    ],
  },
  {
    group: 'Catalog',
    items: [
      { to: paths.adminProducts, label: 'Products', icon: Package },
      { to: paths.adminCategories, label: 'Categories', icon: Tags },
      { to: paths.adminCollections, label: 'Drops', icon: Layers },
      { to: paths.adminJournal, label: 'Blog', icon: BookOpen },
    ],
  },
  {
    group: 'Site',
    items: [
      { to: paths.adminCms, label: 'Content & layout', icon: PanelsTopLeft },
      { to: paths.adminSettings, label: 'Settings', icon: Settings },
    ],
  },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [navOpen, setNavOpen] = useState(false);
  const [newContacts, setNewContacts] = useState(0);

  useEffect(() => {
    setNavOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    adminApi
      .stats()
      .then((res) => setNewContacts(res.data.contactsNew || 0))
      .catch(() => setNewContacts(0));
  }, [location.pathname]);

  function onLogout() {
    logout();
    navigate(paths.adminLogin);
  }

  return (
    <div className={`zg-admin${navOpen ? ' is-nav-open' : ''}`}>
      <button
        type="button"
        className="zg-admin__menu-btn"
        aria-label={navOpen ? 'Close menu' : 'Open menu'}
        onClick={() => setNavOpen((v) => !v)}
      >
        {navOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {navOpen ? (
        <button
          type="button"
          className="zg-admin__backdrop"
          aria-label="Close menu"
          onClick={() => setNavOpen(false)}
        />
      ) : null}

      <aside className="zg-admin__sidebar">
        <div className="zg-admin__brand">
          <strong>ZOGONE</strong>
          <span>Admin portal</span>
        </div>
        <nav className="zg-admin__nav" aria-label="Admin">
          {NAV.map((section) => (
            <div key={section.group}>
              <p className="zg-admin__nav-label">{section.group}</p>
              {section.items.map((item) => {
                const Icon = item.icon;
                const badge =
                  'badgeKey' in item && item.badgeKey === 'contacts' && newContacts > 0
                    ? newContacts
                    : 0;
                return (
                  <NavLink key={item.to} to={item.to} end={'end' in item ? item.end : false}>
                    <Icon size={16} aria-hidden />
                    <span>{item.label}</span>
                    {badge ? <em className="zg-admin__nav-badge">{badge}</em> : null}
                  </NavLink>
                );
              })}
            </div>
          ))}
          <p className="zg-admin__nav-label">Switch</p>
          <Link to={paths.home} className="zg-admin__nav-link">
            View storefront
          </Link>
        </nav>
        <div className="zg-admin__sidebar-foot">
          <p>{user?.email}</p>
          <button type="button" onClick={onLogout}>
            Sign out
          </button>
        </div>
      </aside>
      <main className="zg-admin__main">
        <Outlet />
      </main>
    </div>
  );
}

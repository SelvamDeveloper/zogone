import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { paths } from '../routes/paths';
import '../styles/admin.css';

const NAV = [
  { to: paths.adminHome, label: 'Dashboard', end: true },
  { to: paths.adminOrders, label: 'Orders' },
  { to: paths.adminProducts, label: 'Products' },
  { to: paths.adminCategories, label: 'Categories' },
  { to: paths.adminCollections, label: 'Drops' },
  { to: paths.adminJournal, label: 'Journal' },
  { to: paths.adminSettings, label: 'Settings' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function onLogout() {
    logout();
    navigate(paths.adminLogin);
  }

  return (
    <div className="zg-admin">
      <aside className="zg-admin__sidebar">
        <div className="zg-admin__brand">
          <strong>ZOGONE</strong>
          <span>Admin</span>
        </div>
        <nav className="zg-admin__nav" aria-label="Admin">
          <p className="zg-admin__nav-label">Control</p>
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              {item.label}
            </NavLink>
          ))}
          <p className="zg-admin__nav-label">Switch</p>
          <Link to={paths.home}>View storefront</Link>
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

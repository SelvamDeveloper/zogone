import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { paths } from '../../routes/paths';
import { getApiErrorMessage } from '../../utils/apiError';
import { zgToast } from '../../utils/toast';
import Input from '../../components/zogone/Input';
import Button from '../../components/zogone/Button';
import '../../styles/admin.css';

export default function AdminLoginPage() {
  const { adminLogin, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@zogone.com');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  if (!loading && isAdmin) return <Navigate to={paths.adminHome} replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await adminLogin(email, password);
      zgToast.success('Welcome back');
      navigate(paths.adminHome);
    } catch (err) {
      zgToast.error(getApiErrorMessage(err, 'Login failed'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="zg-admin-login">
      <div className="zg-admin-login__card">
        <h1>Zogone Admin</h1>
        <p>Sign in to manage drops, products, and orders.</p>
        <form className="zg-form" onSubmit={onSubmit}>
          <Input
            label="Email"
            type="email"
            name="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
          />
          <Input
            label="Password"
            type="password"
            name="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
          <Button type="submit" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
        <p style={{ marginTop: 20, fontSize: 13 }}>
          <Link to={paths.home}>← Back to storefront</Link>
        </p>
      </div>
    </div>
  );
}

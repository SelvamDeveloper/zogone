import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Input from '../../components/zogone/Input';
import Button from '../../components/zogone/Button';
import { paths } from '../../routes/paths';
import { zgToast } from '../../utils/toast';
import '../storefront/ContentPages.css';

export default function SignInPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    zgToast.success('Auth API comes next — form is ready locally');
  }

  return (
    <div className="zg-content zg-container" style={{ maxWidth: 480 }}>
      <h1>Sign in</h1>
      <p>New to Zogone? Account creation arrives with the auth module.</p>
      <form className="zg-form" onSubmit={onSubmit} style={{ marginTop: 24 }}>
        <Input
          label="Email"
          type="email"
          name="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          label="Password"
          type="password"
          name="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit">Log in</Button>
      </form>
      <p style={{ marginTop: 20 }}>
        <Link to={paths.shop}>Continue shopping</Link>
      </p>
    </div>
  );
}

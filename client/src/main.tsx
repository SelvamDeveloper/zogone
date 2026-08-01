import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import ErrorBoundary from './components/ErrorBoundary';
import App from './App';
import './index.css';
import './components/zogone/Button.css';
import './components/zogone/Input.css';
import './components/ui/Skeleton.css';
import './components/storefront/ProductCard.css';
import './components/storefront/Navbar.css';
import './components/storefront/Footer.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);

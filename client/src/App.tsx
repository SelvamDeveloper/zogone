import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import StorefrontLayout from './layouts/StorefrontLayout';
import AdminLayout from './layouts/AdminLayout';
import AdminProtectedRoute from './components/AdminProtectedRoute';
import HomePage from './pages/storefront/HomePage';
import ShopPage from './pages/storefront/ShopPage';
import ProductPage from './pages/storefront/ProductPage';
import AboutPage from './pages/storefront/AboutPage';
import ContactPage from './pages/storefront/ContactPage';
import FaqPage from './pages/storefront/FaqPage';
import CartPage from './pages/storefront/CartPage';
import CheckoutPage from './pages/storefront/CheckoutPage';
import WishlistPage from './pages/storefront/WishlistPage';
import TrackOrderPage from './pages/storefront/TrackOrderPage';
import {
  PrivacyPolicyPage,
  ReturnsPolicyPage,
  ShippingPolicyPage,
} from './pages/storefront/PolicyPages';
import SignInPage from './pages/auth/SignInPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminProductFormPage from './pages/admin/AdminProductFormPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminOrderDetailPage from './pages/admin/AdminOrderDetailPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminCollectionsPage from './pages/admin/AdminCollectionsPage';
import AdminJournalPage from './pages/admin/AdminJournalPage';
import AdminContactsPage from './pages/admin/AdminContactsPage';
import AdminCmsPage from './pages/admin/AdminCmsPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import JournalPage from './pages/storefront/JournalPage';
import JournalPostPage from './pages/storefront/JournalPostPage';
import { paths } from './routes/paths';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/login/" element={<AdminLoginPage />} />

            <Route
              path="/admin"
              element={
                <AdminProtectedRoute>
                  <AdminLayout />
                </AdminProtectedRoute>
              }
            >
              <Route index element={<AdminDashboardPage />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="products/" element={<AdminProductsPage />} />
              <Route path="products/new" element={<AdminProductFormPage />} />
              <Route path="products/new/" element={<AdminProductFormPage />} />
              <Route path="products/:id" element={<AdminProductFormPage />} />
              <Route path="products/:id/" element={<AdminProductFormPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="orders/" element={<AdminOrdersPage />} />
              <Route path="orders/:id" element={<AdminOrderDetailPage />} />
              <Route path="orders/:id/" element={<AdminOrderDetailPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="categories/" element={<AdminCategoriesPage />} />
              <Route path="collections" element={<AdminCollectionsPage />} />
              <Route path="collections/" element={<AdminCollectionsPage />} />
              <Route path="journal" element={<AdminJournalPage />} />
              <Route path="journal/" element={<AdminJournalPage />} />
              <Route path="contacts" element={<AdminContactsPage />} />
              <Route path="contacts/" element={<AdminContactsPage />} />
              <Route path="cms" element={<AdminCmsPage />} />
              <Route path="cms/" element={<AdminCmsPage />} />
              <Route path="reports" element={<AdminReportsPage />} />
              <Route path="reports/" element={<AdminReportsPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
              <Route path="settings/" element={<AdminSettingsPage />} />
            </Route>

            <Route element={<StorefrontLayout />}>
              <Route index element={<HomePage />} />
              <Route path="shop" element={<ShopPage />} />
              <Route path="shop/" element={<ShopPage />} />
              <Route path="product/:slug" element={<ProductPage />} />
              <Route path="product/:slug/" element={<ProductPage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="about/" element={<AboutPage />} />
              <Route path="contact" element={<ContactPage />} />
              <Route path="contact/" element={<ContactPage />} />
              <Route path="faq" element={<FaqPage />} />
              <Route path="faq/" element={<FaqPage />} />
              <Route path="journal" element={<JournalPage />} />
              <Route path="journal/" element={<JournalPage />} />
              <Route path="journal/:slug" element={<JournalPostPage />} />
              <Route path="journal/:slug/" element={<JournalPostPage />} />
              <Route path="cart" element={<CartPage />} />
              <Route path="cart/" element={<CartPage />} />
              <Route path="checkout" element={<CheckoutPage />} />
              <Route path="checkout/" element={<CheckoutPage />} />
              <Route path="wishlist" element={<WishlistPage />} />
              <Route path="wishlist/" element={<WishlistPage />} />
              <Route path="track-order" element={<TrackOrderPage />} />
              <Route path="track-order/" element={<TrackOrderPage />} />
              <Route path="policies/shipping" element={<ShippingPolicyPage />} />
              <Route path="policies/shipping/" element={<ShippingPolicyPage />} />
              <Route path="policies/returns" element={<ReturnsPolicyPage />} />
              <Route path="policies/returns/" element={<ReturnsPolicyPage />} />
              <Route path="policies/privacy" element={<PrivacyPolicyPage />} />
              <Route path="policies/privacy/" element={<PrivacyPolicyPage />} />
              <Route path="accounts/sign-in" element={<SignInPage />} />
              <Route path="accounts/sign-in/" element={<SignInPage />} />
              <Route path="*" element={<Navigate to={paths.home} replace />} />
            </Route>
          </Routes>
          <Toaster position="top-center" toastOptions={{ duration: 2800 }} />
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import AnnouncementBar from './components/AnnouncementBar.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import CategoryPage from './pages/CategoryPage.jsx';
import ShopPage from './pages/ShopPage.jsx';
import CartPage from './pages/CartPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import CheckoutAddressPage from './pages/CheckoutAddressPage.jsx';
import CheckoutPaymentPage from './pages/CheckoutPaymentPage.jsx';
import WishlistPage from './pages/WishlistPage.jsx';
import AccountPage from './pages/AccountPage.jsx';
import OrderDetailPage from './pages/OrderDetailPage.jsx';
import AdminLoginPage from './pages/admin/AdminLoginPage.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminProducts from './pages/admin/AdminProducts.jsx';
import AdminOrders from './pages/admin/AdminOrders.jsx';
import AdminCustomers from './pages/admin/AdminCustomers.jsx';
import AdminInventory from './pages/admin/AdminInventory.jsx';
import AdminCoupons from './pages/admin/AdminCoupons.jsx';
import AdminHomepage from './pages/admin/AdminHomepage.jsx';
import AdminPayments from './pages/admin/AdminPayments.jsx';
import AdminSettings from './pages/admin/AdminSettings.jsx';
import AdminCategories from './pages/admin/AdminCategories.jsx';
import AdminRefunds from './pages/admin/AdminRefunds.jsx';
import AdminShipments from './pages/admin/AdminShipments.jsx';
import AdminDelivery from './pages/admin/AdminDelivery.jsx';
import AdminReturns from './pages/admin/AdminReturns.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  return (
    <>
      <ScrollToTop />
      {!isAdminRoute && (
        <div className="print:hidden">
          <AnnouncementBar />
          <Navbar />
        </div>
      )}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/category/:slug" element={<CategoryPage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/checkout/address" element={<CheckoutAddressPage />} />
        <Route path="/checkout/payment" element={<CheckoutPaymentPage />} />
        <Route path="/orders/:id" element={<OrderDetailPage />} />

        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="inventory" element={<AdminInventory />} />
          <Route path="coupons" element={<AdminCoupons />} />
          <Route path="homepage" element={<AdminHomepage />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="refunds" element={<AdminRefunds />} />
          <Route path="shipments" element={<AdminShipments />} />
          <Route path="delivery" element={<AdminDelivery />} />
          <Route path="returns" element={<AdminReturns />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        <Route path="*" element={<Home />} />
      </Routes>
      {!isAdminRoute && (
        <div className="print:hidden">
          <Footer />
        </div>
      )}
    </>
  );
}

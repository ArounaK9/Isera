import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import ShopNav from './components/ShopNav';
import ShopFooter from './components/ShopFooter';
import AdminLayout from './components/AdminLayout';

import { Home, Catalogue, ProductDetail, Checkout } from './pages/ShopPages';
import AdminLogin from './pages/AdminLogin';
import Dashboard from './pages/AdminDashboard';
import AdminProducts from './pages/AdminProducts';
import ProductForm from './pages/ProductForm';
import AdminOrders from './pages/AdminOrders';
import { AdminCategories, AdminCustomers, AdminSettings } from './pages/AdminMisc';

function ProtectedRoute() {
  const { admin, loading } = useAuth();
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#f4f3f0', flexDirection: 'column', gap: 20 }}>
      <div className="loader-ring" />
    </div>
  );
  return admin ? <Outlet /> : <Navigate to="/admin/login" replace />;
}

function ShopLayout() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <ShopNav />
      <div style={{ flex: 1 }}>
        <Outlet />
      </div>
      <ShopFooter />
    </div>
  );
}



export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#f4f3f0',
                color: '#1c1917',
                border: '1px solid #d0cdc6',
                borderRadius: 0,
                fontSize: 13,
                fontFamily: 'Inter, sans-serif',
              },
              success: { iconTheme: { primary: '#9a7b4f', secondary: '#f4f3f0' } },
              error: { iconTheme: { primary: 'var(--red)', secondary: '#f4f3f0' } },
            }}
          />
          <Routes>
            {/* ─── SHOP ─── */}
            <Route element={<ShopLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/catalogue" element={<Catalogue />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/checkout" element={<Checkout />} />
            </Route>

            {/* ─── ADMIN ─── */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<AdminLayout />}>
                <Route path="/admin" element={<Dashboard />} />
                <Route path="/admin/products" element={<AdminProducts />} />
                <Route path="/admin/products/new" element={<ProductForm />} />
                <Route path="/admin/products/:id/edit" element={<ProductForm />} />
                <Route path="/admin/categories" element={<AdminCategories />} />
                <Route path="/admin/orders" element={<AdminOrders />} />
                <Route path="/admin/customers" element={<AdminCustomers />} />
                <Route path="/admin/settings" element={<AdminSettings />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

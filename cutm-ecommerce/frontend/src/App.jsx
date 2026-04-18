import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Navbar from './components/layout/Navbar.jsx';
import HomePage           from './pages/HomePage.jsx';
import ProductsPage       from './pages/ProductsPage.jsx';
import ProductDetailPage  from './pages/ProductDetailPage.jsx';
import CartPage           from './pages/CartPage.jsx';
import CheckoutPage       from './pages/CheckoutPage.jsx';
import OrdersPage         from './pages/OrdersPage.jsx';
import OrderDetailPage    from './pages/OrderDetailPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';
import { LoginPage, RegisterPage } from './pages/AuthPages.jsx';
import { useAuthStore } from './lib/authStore.js';

const qc = new QueryClient({
  defaultOptions: { queries: { staleTime: 1000 * 60, retry: 1 } },
});

function ProtectedRoute({ roles }) {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}

function Layout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main>
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            {/* Public */}
            <Route path="/"            element={<HomePage />} />
            <Route path="/products"    element={<ProductsPage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />
            <Route path="/login"       element={<LoginPage />} />
            <Route path="/register"    element={<RegisterPage />} />

            <Route path="/cart"       element={<CartPage />} />
            <Route path="/checkout"   element={<CheckoutPage />} />

            {/* Authenticated */}
            <Route element={<ProtectedRoute />}>
              <Route path="/orders"     element={<OrdersPage />} />
              <Route path="/orders/:id" element={<OrderDetailPage />} />
            </Route>

            {/* Admin */}
            <Route element={<ProtectedRoute roles={['admin']} />}>
              <Route path="/admin" element={<AdminDashboardPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

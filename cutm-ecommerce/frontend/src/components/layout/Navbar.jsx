import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Bell, User, Menu, LogOut, X } from 'lucide-react';
import { useAuthStore } from '../../lib/authStore.js';
import { useCartStore } from '../../lib/cartStore.js';
import { useNotifications } from '../../hooks/useApi.js';

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const items = useCartStore((s) => s.items);
  const { data: notifs } = useNotifications();

  const cartCount   = items.reduce((sum, i) => sum + i.quantity, 0);
  const unreadCount = notifs?.filter(n => !n.is_read).length ?? 0;

  return (
    <header className="sticky top-0 z-50 bg-[#1a3a6b] text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 flex-shrink-0">
          <div className="w-9 h-9 rounded-full bg-amber-400 flex items-center justify-center font-bold text-[#1a3a6b] text-sm flex-shrink-0">CU</div>
          <div className="hidden sm:block">
            <span className="font-bold text-lg tracking-tight">Centurion</span>
            <span className="font-light text-base ml-1">University</span>
            <p className="text-xs text-blue-200 leading-none -mt-0.5">Shaping Lives... Empowering Communities...</p>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <Link to="/" className="hover:text-amber-300 transition-colors">Home</Link>
          <Link to="/products" className="hover:text-amber-300 transition-colors">Products</Link>
          {user?.role === 'admin' && (
            <Link to="/admin" className="hover:text-amber-300 transition-colors">Dashboard</Link>
          )}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-1">
          {/* Cart — always visible */}
          <Link to="/cart" id="nav-cart-btn" className="relative p-2 hover:bg-white/10 rounded-full transition-colors">
            <ShoppingCart size={20} />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-amber-400 text-[#1a3a6b] text-[10px] min-w-[18px] h-[18px] px-0.5 rounded-full flex items-center justify-center font-bold">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Notifications */}
          <Link to="/notifications" className="relative p-2 hover:bg-white/10 rounded-full transition-colors hidden sm:flex">
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-0.5 right-0.5 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {unreadCount}
              </span>
            )}
          </Link>

          {/* User */}
          {user ? (
            <div className="relative group hidden sm:block">
              <button className="flex items-center gap-2 p-2 hover:bg-white/10 rounded-full transition-colors">
                <User size={20} />
              </button>
              <div className="absolute right-0 top-11 w-48 bg-white text-gray-800 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                <div className="p-3 border-b">
                  <p className="font-medium text-sm">{user.name}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
                <Link to="/orders" className="block px-3 py-2 text-sm hover:bg-gray-50">My Orders</Link>
                <button onClick={() => { logout(); navigate('/login'); }}
                  className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                  <LogOut size={14} /> Logout
                </button>
              </div>
            </div>
          ) : (
            <Link to="/login" className="hidden sm:inline-flex bg-amber-400 text-[#1a3a6b] px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-amber-300 transition-colors ml-1">
              Login
            </Link>
          )}

          {/* Mobile hamburger */}
          <button onClick={() => setMobileOpen(o => !o)} className="md:hidden p-2 hover:bg-white/10 rounded-full transition-colors ml-1">
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#162f5a] border-t border-white/10 px-4 py-4 space-y-3 text-sm">
          <Link to="/" onClick={() => setMobileOpen(false)} className="block py-2 hover:text-amber-300 transition-colors">Home</Link>
          <Link to="/products" onClick={() => setMobileOpen(false)} className="block py-2 hover:text-amber-300 transition-colors">Products</Link>
          <Link to="/cart" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 py-2 hover:text-amber-300 transition-colors">
            <ShoppingCart size={16} /> Cart {cartCount > 0 && <span className="bg-amber-400 text-[#1a3a6b] text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">{cartCount}</span>}
          </Link>
          {user ? (
            <>
              <Link to="/orders" onClick={() => setMobileOpen(false)} className="block py-2 hover:text-amber-300">My Orders</Link>
              <button onClick={() => { logout(); navigate('/login'); setMobileOpen(false); }} className="flex items-center gap-2 py-2 text-red-300 hover:text-red-200">
                <LogOut size={14} /> Logout
              </button>
            </>
          ) : (
            <Link to="/login" onClick={() => setMobileOpen(false)} className="inline-flex bg-amber-400 text-[#1a3a6b] px-4 py-2 rounded-lg font-semibold hover:bg-amber-300 transition-colors">Login</Link>
          )}
        </div>
      )}
    </header>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, X, Search, User } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import CartDrawer from '../store/CartDrawer';

export default function Header() {
  const { itemCount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const navLinks = [
    { label: 'Shop All', to: '/products' },
    { label: 'Men', to: '/products?category=men' },
    { label: 'Women', to: '/products?category=women' },
    { label: 'New Arrivals', to: '/products?tag=new' },
    { label: 'Sale', to: '/products?tag=sale' },
  ];

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 bg-black/90 backdrop-blur-md border-b border-white/8">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="shrink-0">
            <span className="font-black text-2xl tracking-[0.15em] text-white">
              SER<span className="text-amber-400">IUS</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="text-sm text-white/60 hover:text-amber-400 transition-colors tracking-wide font-medium"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/products')}
              className="p-2 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition-colors"
            >
              <Search size={20} />
            </button>

            <button
              onClick={() => navigate(user ? '/account' : '/login')}
              className="p-2 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition-colors"
            >
              <User size={20} />
            </button>

            <button
              onClick={() => setCartOpen(true)}
              className="relative p-2 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition-colors"
            >
              <ShoppingBag size={20} />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4.5 h-4.5 bg-amber-400 text-black text-[10px] font-black rounded-full flex items-center justify-center px-1">
                  {itemCount}
                </span>
              )}
            </button>

            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-2 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition-colors"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {menuOpen && (
          <div className="md:hidden border-t border-white/8 bg-black/95 backdrop-blur-xl">
            <nav className="flex flex-col p-4 gap-1">
              {navLinks.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => setMenuOpen(false)}
                  className="px-4 py-3 rounded-xl text-white/70 hover:text-amber-400 hover:bg-white/5 transition-all font-medium tracking-wide"
                >
                  {l.label}
                </Link>
              ))}
              <div className="mt-3 pt-3 border-t border-white/8">
                {user ? (
                  <Link
                    to="/account"
                    onClick={() => setMenuOpen(false)}
                    className="px-4 py-3 block rounded-xl text-white/70 hover:text-amber-400 hover:bg-white/5 transition-all"
                  >
                    My Account
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="px-4 py-3 block rounded-xl text-white/70 hover:text-amber-400 hover:bg-white/5 transition-all"
                  >
                    Sign In
                  </Link>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Cart Drawer */}
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />

      {/* Spacer */}
      <div className="h-16" />
    </>
  );
}
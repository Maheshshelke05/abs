import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Home, UtensilsCrossed } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { cn } from '../lib/utils';

export default function Navbar() {
  const { cart } = useCart();
  const location = useLocation();
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/menu', icon: UtensilsCrossed, label: 'Menu' },
    { path: '/cart', icon: ShoppingCart, label: 'Cart', badge: cartCount },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:top-0 md:bottom-auto glass border-t md:border-t-0 md:border-b border-white/10 px-4 py-2 md:py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="hidden md:flex items-center gap-2">
          <span className="text-2xl font-bold text-primary">SHAWARMA<span className="text-white">HOUSE</span></span>
        </Link>
        
        <div className="flex flex-1 md:flex-none justify-around md:justify-end md:gap-8 items-center">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "relative flex flex-col md:flex-row items-center gap-1 md:gap-2 p-2 transition-colors",
                location.pathname === item.path ? "text-primary" : "text-gray-400 hover:text-white"
              )}
            >
              <item.icon size={24} />
              <span className="text-[10px] md:text-sm font-medium">{item.label}</span>
              {item.badge > 0 && (
                <span className="absolute -top-1 -right-1 md:top-0 md:-right-2 bg-primary text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full">
                  {item.badge}
                </span>
              )}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}

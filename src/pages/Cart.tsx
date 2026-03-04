import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { MIN_ORDER_AMOUNT } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function Cart() {
  const { cart, updateQuantity, removeFromCart, total } = useCart();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="inline-flex items-center justify-center w-24 h-24 bg-white/5 rounded-full mb-4">
          <ShoppingBag size={48} className="text-gray-500" />
        </div>
        <h1 className="text-3xl font-bold">Your cart is empty</h1>
        <p className="text-gray-400">Add some delicious shawarma to get started!</p>
        <Link 
          to="/menu" 
          className="inline-block px-8 py-4 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl transition-all"
        >
          Browse Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
      <header>
        <h1 className="text-3xl font-bold">Your <span className="text-primary">Cart</span></h1>
        <p className="text-gray-400">{cart.length} items in your bag</p>
      </header>

      <div className="space-y-4">
        <AnimatePresence>
          {cart.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="glass p-4 rounded-2xl flex items-center gap-4"
            >
              <img 
                src={item.image_url} 
                alt={item.name} 
                className="w-20 h-20 object-cover rounded-xl"
                referrerPolicy="no-referrer"
              />
              <div className="flex-1">
                <h3 className="font-bold">{item.name}</h3>
                <p className="text-primary font-bold">₹{item.price}</p>
              </div>
              <div className="flex items-center gap-3 bg-white/5 rounded-lg p-1">
                <button 
                  onClick={() => updateQuantity(item.id, -1)}
                  className="p-1 hover:bg-white/10 rounded"
                >
                  <Minus size={16} />
                </button>
                <span className="font-bold w-4 text-center">{item.quantity}</span>
                <button 
                  onClick={() => updateQuantity(item.id, 1)}
                  className="p-1 hover:bg-white/10 rounded"
                >
                  <Plus size={16} />
                </button>
              </div>
              <button 
                onClick={() => removeFromCart(item.id)}
                className="p-2 text-gray-500 hover:text-red-500 transition-colors"
              >
                <Trash2 size={20} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="glass p-6 rounded-3xl space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between text-gray-400">
            <span>Subtotal</span>
            <span>₹{total}</span>
          </div>
          <div className="flex justify-between text-gray-400">
            <span>Delivery Fee</span>
            <span className="text-green-500">FREE</span>
          </div>
          <div className="pt-4 border-t border-white/10 flex justify-between items-center">
            <span className="text-xl font-bold">Total</span>
            <span className="text-2xl font-black text-primary">₹{total}</span>
          </div>
        </div>

        {total < MIN_ORDER_AMOUNT && (
          <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl text-red-500 text-sm font-medium text-center">
            Minimum order amount is ₹{MIN_ORDER_AMOUNT}. Add ₹{MIN_ORDER_AMOUNT - total} more to checkout.
          </div>
        )}

        <button
          disabled={total < MIN_ORDER_AMOUNT}
          onClick={() => navigate('/checkout')}
          className="w-full py-4 bg-primary hover:bg-primary-dark disabled:opacity-50 disabled:hover:bg-primary text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
        >
          Proceed to Checkout
          <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
}

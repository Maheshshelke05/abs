import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Plus, Minus, Leaf, Flame } from 'lucide-react';
import { useCart, MenuItem } from '../context/CartContext';
import { cn } from '../lib/utils';

const CATEGORIES = ['All', 'Shawarma', 'Momos', 'Special Omelette', 'Peri Peri'];

export default function Menu() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const { cart, addToCart, updateQuantity } = useCart();

  useEffect(() => {
    fetch('/api/menu')
      .then(res => res.json())
      .then(setItems);
  }, []);

  const filteredItems = activeCategory === 'All' 
    ? items 
    : items.filter(item => item.category === activeCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <header className="text-center space-y-4">
        <h1 className="text-4xl font-black">Our <span className="text-primary">Menu</span></h1>
        <p className="text-gray-400">Deliciousness delivered to your doorstep</p>
      </header>

      {/* Categories */}
      <div className="flex overflow-x-auto gap-4 pb-4 no-scrollbar">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={cn(
              "px-6 py-2 rounded-full font-bold whitespace-nowrap transition-all",
              activeCategory === cat 
                ? "bg-primary text-white" 
                : "glass text-gray-400 hover:text-white"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => {
          const cartItem = cart.find(i => i.id === item.id);
          return (
            <motion.div
              layout
              key={item.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ y: -8, scale: 1.02 }}
              onClick={() => window.location.href = `/product/${item.id}`}
              className="glass rounded-3xl overflow-hidden flex flex-col cursor-pointer group"
            >
              <div className="relative h-48 overflow-hidden">
                <img 
                  src={item.image_url} 
                  alt={item.name} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-4 left-4 flex gap-2">
                  {item.is_veg ? (
                    <div className="bg-green-500/20 backdrop-blur-md border border-green-500/30 p-1.5 rounded-lg">
                      <Leaf className="text-green-500" size={16} />
                    </div>
                  ) : (
                    <div className="bg-red-500/20 backdrop-blur-md border border-red-500/30 p-1.5 rounded-lg">
                      <Flame className="text-red-500" size={16} />
                    </div>
                  )}
                </div>
              </div>
              
              <div className="p-6 flex-1 flex flex-col gap-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold">{item.name}</h3>
                    <p className="text-gray-400 text-sm line-clamp-2">{item.description}</p>
                  </div>
                  <span className="text-primary font-black text-xl">₹{item.price}</span>
                </div>

                <div className="mt-auto pt-4">
                  {cartItem ? (
                    <div className="flex items-center justify-between bg-white/10 rounded-xl p-1">
                      <button 
                        onClick={() => updateQuantity(item.id, -1)}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                      >
                        <Minus size={20} />
                      </button>
                      <span className="font-bold">{cartItem.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, 1)}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                      >
                        <Plus size={20} />
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => addToCart(item)}
                      className="w-full py-3 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                      <Plus size={20} />
                      Add to Cart
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

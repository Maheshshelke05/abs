import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Plus, Minus, Leaf, Flame, ArrowLeft, ShoppingCart } from 'lucide-react';
import { useCart, MenuItem } from '../context/CartContext';
import toast from 'react-hot-toast';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<MenuItem | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<MenuItem[]>([]);
  const [quantity, setQuantity] = useState(1);
  const { cart, addToCart, updateQuantity } = useCart();

  useEffect(() => {
    fetch('/api/menu')
      .then(res => res.json())
      .then((items: MenuItem[]) => {
        const currentProduct = items.find(item => item.id === Number(id));
        setProduct(currentProduct || null);
        
        if (currentProduct) {
          const related = items
            .filter(item => item.category === currentProduct.category && item.id !== currentProduct.id)
            .slice(0, 4);
          setRelatedProducts(related);
        }
      });
  }, [id]);

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
      </div>
    );
  }

  const cartItem = cart.find(i => i.id === product.id);
  const currentQuantity = cartItem?.quantity || 0;

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    toast.success(`${quantity} ${product.name} added to cart!`);
    setQuantity(1);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative h-[60vh] overflow-hidden"
      >
        <img 
          src={product.image_url} 
          alt={product.name}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
        
        <button
          onClick={() => navigate(-1)}
          className="absolute top-24 left-4 md:left-8 glass p-3 rounded-full hover:bg-white/20 transition-all"
        >
          <ArrowLeft size={24} />
        </button>

        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center gap-3 mb-4">
              {product.is_veg ? (
                <div className="bg-green-500/20 backdrop-blur-md border border-green-500/30 p-2 rounded-lg">
                  <Leaf className="text-green-500" size={20} />
                </div>
              ) : (
                <div className="bg-red-500/20 backdrop-blur-md border border-red-500/30 p-2 rounded-lg">
                  <Flame className="text-red-500" size={20} />
                </div>
              )}
              <span className="glass px-4 py-1 rounded-full text-sm font-bold">{product.category}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black mb-3">{product.name}</h1>
            <p className="text-xl text-gray-300 mb-4">{product.description}</p>
            <div className="flex items-center gap-4">
              <span className="text-4xl font-black text-primary">₹{product.price}</span>
              {currentQuantity > 0 && (
                <span className="glass px-4 py-2 rounded-full text-sm">
                  {currentQuantity} in cart
                </span>
              )}
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Add to Cart Section */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="glass p-6 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6 mb-12"
        >
          <div className="flex items-center gap-4">
            <span className="text-gray-400">Quantity:</span>
            <div className="flex items-center gap-3 bg-white/5 rounded-xl p-2">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Minus size={20} />
              </button>
              <span className="font-bold text-xl w-12 text-center">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Plus size={20} />
              </button>
            </div>
          </div>
          
          <div className="flex gap-4 w-full md:w-auto">
            <button
              onClick={handleAddToCart}
              className="flex-1 md:flex-none px-8 py-4 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <ShoppingCart size={20} />
              Add to Cart - ₹{product.price * quantity}
            </button>
          </div>
        </motion.div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="text-3xl font-bold mb-6">More from {product.category}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  whileHover={{ y: -8 }}
                  className="glass rounded-2xl overflow-hidden cursor-pointer"
                  onClick={() => navigate(`/product/${item.id}`)}
                >
                  <div className="relative h-48 overflow-hidden">
                    <img 
                      src={item.image_url} 
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-3 left-3">
                      {item.is_veg ? (
                        <div className="bg-green-500/20 backdrop-blur-md border border-green-500/30 p-1.5 rounded-lg">
                          <Leaf className="text-green-500" size={14} />
                        </div>
                      ) : (
                        <div className="bg-red-500/20 backdrop-blur-md border border-red-500/30 p-1.5 rounded-lg">
                          <Flame className="text-red-500" size={14} />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold mb-1 line-clamp-1">{item.name}</h3>
                    <p className="text-sm text-gray-400 mb-2 line-clamp-2">{item.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-primary font-bold text-lg">₹{item.price}</span>
                      <button className="p-2 bg-primary/20 hover:bg-primary/30 rounded-lg transition-colors">
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

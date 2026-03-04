import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Star, Truck, ShieldCheck, ArrowRight, Sparkles, Clock, Award, Zap } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Home() {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/menu')
      .then(res => res.json())
      .then(data => setItems(data.slice(0, 6)));
  }, []);

  return (
    <div className="space-y-0">
      {/* Mobile-Optimized Hero Section */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden pt-16">
        {/* Background */}
        <div className="absolute inset-0 z-0">
          <motion.img 
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.2 }}
            src="https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=1920&q=80" 
            alt="Shawarma"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/40" />
        </div>

        <div className="relative z-10 text-center px-4 w-full max-w-lg">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Heading - Mobile Optimized */}
            <motion.h1 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-5xl sm:text-6xl md:text-7xl font-black mb-4 leading-tight"
            >
              Best
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-orange-400 to-primary animate-gradient">
                Shawarma
              </span>
              <br />
              in Town
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-base sm:text-lg text-gray-300 mb-8 leading-relaxed px-2"
            >
              Fresh, hot & delivered fast! Order now and get it in 30 minutes.
            </motion.p>

            {/* CTA Buttons - Mobile Friendly */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="flex flex-col gap-3 px-4"
            >
              <Link 
                to="/menu" 
                className="w-full px-8 py-4 bg-gradient-to-r from-primary to-orange-500 text-white font-bold rounded-2xl shadow-lg shadow-primary/30 flex items-center justify-center gap-2 active:scale-95 transition-transform"
              >
                Order Now
                <ArrowRight size={20} />
              </Link>
              <a 
                href="#popular"
                className="w-full px-8 py-4 glass backdrop-blur-md text-white font-bold rounded-2xl border border-white/20 active:scale-95 transition-transform"
              >
                View Menu
              </a>
            </motion.div>

            {/* Quick Stats - Mobile */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="grid grid-cols-3 gap-3 mt-8 px-2"
            >
              {[
                { icon: Star, value: "5.0", label: "Rating" },
                { icon: Clock, value: "30", label: "Minutes" },
                { icon: Zap, value: "5", label: "KM Range" }
              ].map((stat, i) => (
                <div key={i} className="glass backdrop-blur-md px-3 py-3 rounded-xl text-center">
                  <stat.icon className="text-primary mx-auto mb-1" size={20} />
                  <p className="font-black text-lg">{stat.value}</p>
                  <p className="text-xs text-gray-400">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Popular Items - Mobile Grid */}
      <section id="popular" className="py-12 px-4 bg-gray-900">
        <div className="max-w-lg mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center justify-between mb-6"
          >
            <div>
              <h2 className="text-3xl font-black mb-1">Popular Items</h2>
              <p className="text-sm text-gray-400">Customer favorites</p>
            </div>
            <Link to="/menu" className="text-primary font-bold text-sm flex items-center gap-1">
              View All
              <ArrowRight size={16} />
            </Link>
          </motion.div>

          <div className="space-y-4">
            {items.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                onClick={() => window.location.href = `/product/${item.id}`}
                className="glass backdrop-blur-xl rounded-2xl overflow-hidden flex gap-4 p-3 active:scale-95 transition-transform"
              >
                <div className="w-24 h-24 flex-shrink-0 rounded-xl overflow-hidden">
                  <img 
                    src={item.image_url} 
                    alt={item.name} 
                    className="w-full h-full object-cover" 
                    referrerPolicy="no-referrer" 
                  />
                </div>
                <div className="flex-1 flex flex-col justify-between py-1">
                  <div>
                    <h4 className="font-bold text-base mb-1 line-clamp-1">{item.name}</h4>
                    <p className="text-xs text-gray-400 line-clamp-2">{item.description}</p>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-primary font-black text-xl">₹{item.price}</span>
                    <button className="px-4 py-1.5 bg-primary/20 text-primary text-sm font-bold rounded-lg active:scale-95 transition-transform">
                      Add
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mt-6"
          >
            <Link to="/menu" className="inline-flex items-center gap-2 px-8 py-3 bg-primary text-white font-bold rounded-xl active:scale-95 transition-transform">
              View Full Menu
              <ArrowRight size={18} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Location - Mobile Optimized */}
      <section className="py-12 px-4 bg-gradient-to-b from-gray-900 to-black">
        <div className="max-w-lg mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-6"
          >
            <h2 className="text-3xl font-black mb-2">Find Us</h2>
            <p className="text-sm text-gray-400">Shawarma House, Bhiwandi</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="h-[300px] rounded-2xl overflow-hidden glass border border-white/10"
          >
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3766.5!2d73.04146!3d19.23805!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7952e8d20f935%3A0x7c8e0e0e0e0e0e0e!2sShawarma%20House!5e0!3m2!1sen!2sin!4v1646215000000!5m2!1sen!2sin" 
              width="100%" 
              height="100%" 
              style={{ border: 0 }} 
              allowFullScreen 
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </motion.div>

          <motion.a
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            href="https://maps.app.goo.gl/R4hQUdY6pbiUZFLN7"
            target="_blank"
            rel="noopener noreferrer"
            className="block mt-4 w-full px-6 py-3 glass backdrop-blur-md text-center font-bold rounded-xl border border-white/20 active:scale-95 transition-transform"
          >
            Open in Google Maps
          </motion.a>
        </div>
      </section>

      {/* Footer - Why Choose Us */}
      <section className="py-12 px-4 bg-black border-t border-white/10">
        <div className="max-w-lg mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl font-black text-center mb-8"
          >
            Why Choose Us?
          </motion.h2>

          <div className="space-y-4">
            {[
              { 
                icon: Star, 
                title: "Top Rated", 
                desc: "5.0 rating from 1000+ happy customers",
                gradient: "from-yellow-500 to-orange-500"
              },
              { 
                icon: Truck, 
                title: "Fast Delivery", 
                desc: "Get your order in just 30 minutes",
                gradient: "from-blue-500 to-cyan-500"
              },
              { 
                icon: ShieldCheck, 
                title: "Quality Food", 
                desc: "Fresh ingredients, hygienic preparation",
                gradient: "from-green-500 to-emerald-500"
              },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass backdrop-blur-xl p-5 rounded-2xl flex items-center gap-4"
              >
                <div className={`w-14 h-14 bg-gradient-to-br ${feature.gradient} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <feature.icon className="text-white" size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-lg mb-1">{feature.title}</h3>
                  <p className="text-sm text-gray-400">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mt-8 pt-8 border-t border-white/10"
          >
            <p className="text-gray-400 text-sm mb-2">© 2025 Shawarma House, Bhiwandi</p>
            <p className="text-gray-500 text-xs">Made with ❤️ for food lovers</p>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { MIN_ORDER_AMOUNT, DELIVERY_RADIUS_KM, RESTAURANT_LOCATION } from '../lib/utils';
import { MapPin, User, CreditCard, Wallet, Loader2, Navigation, AlertCircle, CheckCircle, Phone } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Checkout() {
  const { cart, total, clearCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState('');
  const [distance, setDistance] = useState<number | null>(null);
  const [locationChecking, setLocationChecking] = useState(false);
  const [locationChecked, setLocationChecked] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    paymentMethod: 'COD'
  });

  useEffect(() => {
    if (cart.length === 0) navigate('/menu');
    if (total < MIN_ORDER_AMOUNT) navigate('/cart');
  }, [cart, total, navigate]);

  const calculateDistance = (lat: number, lng: number): number => {
    const R = 6371;
    const dLat = (lat - RESTAURANT_LOCATION.lat) * Math.PI / 180;
    const dLng = (lng - RESTAURANT_LOCATION.lng) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(RESTAURANT_LOCATION.lat * Math.PI / 180) * Math.cos(lat * Math.PI / 180) *
      Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const checkLocation = () => {
    if (!formData.name || !formData.phone || !address) {
      toast.error('Please fill all details first');
      return;
    }

    setLocationChecking(true);
    
    if (!navigator.geolocation) {
      setLocationChecking(false);
      toast.error('Geolocation not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userPos = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        
        console.log('User Location:', userPos);
        console.log('Restaurant Location:', RESTAURANT_LOCATION);
        
        const distKm = calculateDistance(userPos.lat, userPos.lng);
        console.log('Calculated Distance:', distKm, 'KM');
        
        setDistance(distKm);
        setLocationChecked(true);
        setLocationChecking(false);
        
        if (distKm <= DELIVERY_RADIUS_KM) {
          toast.success(`Great! You are ${distKm.toFixed(2)} KM away from us.`, { duration: 4000 });
        } else {
          toast.error(`Sorry! You are ${distKm.toFixed(2)} KM away. We deliver within ${DELIVERY_RADIUS_KM} KM only.`, { duration: 5000 });
        }
      },
      (error) => {
        setLocationChecking(false);
        console.error('Geolocation error:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        
        if (error.code === 1) {
          toast.error('Location permission denied. Please allow location access in browser settings.', { duration: 6000 });
        } else if (error.code === 2) {
          toast.error('Location unavailable. Please enable GPS and try again.', { duration: 5000 });
        } else if (error.code === 3) {
          toast.error('Location request timeout. Please try again.', { duration: 5000 });
        } else {
          toast.error('Unable to get location. Please try again.', { duration: 5000 });
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0
      }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!locationChecked) {
      toast.error('Please check your distance first');
      return;
    }
    
    if (distance === null || distance > DELIVERY_RADIUS_KM) {
      toast.error(`Sorry! You are outside our ${DELIVERY_RADIUS_KM} KM delivery range.`);
      return;
    }
    
    setLoading(true);
    
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: formData.name,
          customer_phone: formData.phone,
          address,
          total_amount: total,
          payment_method: formData.paymentMethod,
          items: cart
        })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Order placed successfully!');
        clearCart();
        navigate(`/order-status/${data.orderId}`);
      }
    } catch (error) {
      toast.error('Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = formData.name && formData.phone && address;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <header className="text-center">
        <h1 className="text-3xl font-bold mb-2">Checkout</h1>
        <p className="text-gray-400">Complete your order details</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Personal Details */}
        <div className="glass p-6 rounded-3xl space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-sm font-bold">1</div>
            <h2 className="text-xl font-bold">Personal Details</h2>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm text-gray-400 flex items-center gap-2">
                <User size={16} />
                Full Name
              </label>
              <input 
                required
                type="text"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-primary outline-none transition-colors"
                placeholder="Enter your full name"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-gray-400 flex items-center gap-2">
                <Phone size={16} />
                WhatsApp Number
              </label>
              <input 
                required
                type="tel"
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-primary outline-none transition-colors"
                placeholder="Enter WhatsApp number"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-gray-400 flex items-center gap-2">
                <MapPin size={16} />
                Delivery Address
              </label>
              <textarea 
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={3}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-primary outline-none transition-colors"
                placeholder="Enter your complete delivery address..."
              />
            </div>
          </div>
        </div>

        {/* Step 2: Check Distance */}
        <div className="glass p-6 rounded-3xl space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${locationChecked && distance !== null && distance <= DELIVERY_RADIUS_KM ? 'bg-green-500' : 'bg-white/20'}`}>
              {locationChecked && distance !== null && distance <= DELIVERY_RADIUS_KM ? <CheckCircle size={16} /> : '2'}
            </div>
            <h2 className="text-xl font-bold">Check Distance</h2>
          </div>

          <button
            type="button"
            onClick={checkLocation}
            disabled={!isFormValid || locationChecking}
            className="w-full py-4 bg-primary/20 hover:bg-primary/30 disabled:opacity-50 disabled:cursor-not-allowed text-primary font-bold rounded-xl transition-all flex items-center justify-center gap-2 border border-primary/30"
          >
            {locationChecking ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Checking Location...
              </>
            ) : (
              <>
                <Navigation size={20} />
                Check My Distance
              </>
            )}
          </button>

          {!isFormValid && (
            <p className="text-sm text-gray-400 text-center">
              Please fill all details above first
            </p>
          )}

          {locationChecked && distance !== null && (
            <div className={`flex items-start gap-3 p-4 rounded-xl border ${
              distance <= DELIVERY_RADIUS_KM 
                ? 'bg-green-500/10 border-green-500/30 text-green-500' 
                : 'bg-red-500/10 border-red-500/30 text-red-500'
            }`}>
              <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-bold text-lg mb-1">Distance: {distance.toFixed(2)} KM</p>
                <p className="text-sm opacity-90">
                  {distance <= DELIVERY_RADIUS_KM 
                    ? `✓ You are within our ${DELIVERY_RADIUS_KM} KM delivery range!` 
                    : `✗ Sorry, you are outside our ${DELIVERY_RADIUS_KM} KM delivery range.`
                  }
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Step 3: Payment & Place Order */}
        <div className="glass p-6 rounded-3xl space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-sm font-bold">3</div>
            <h2 className="text-xl font-bold">Payment Method</h2>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { id: 'COD', label: 'Cash on Delivery', icon: Wallet },
              { id: 'UPI', label: 'UPI Payment', icon: CreditCard },
            ].map(method => (
              <button
                key={method.id}
                type="button"
                onClick={() => setFormData({...formData, paymentMethod: method.id})}
                className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all ${
                  formData.paymentMethod === method.id 
                    ? "bg-primary/10 border-primary text-primary" 
                    : "bg-white/5 border-white/10 text-gray-400 hover:border-white/20"
                }`}
              >
                <method.icon size={24} />
                <span className="font-bold text-sm text-center">{method.label}</span>
              </button>
            ))}
          </div>

          <div className="pt-4 border-t border-white/10">
            <div className="flex justify-between items-center mb-4">
              <span className="text-gray-400">Total Amount</span>
              <span className="text-2xl font-black text-primary">₹{total}</span>
            </div>

            <button
              disabled={loading || !locationChecked || distance === null || distance > DELIVERY_RADIUS_KM}
              type="submit"
              className="w-full py-4 bg-gradient-to-r from-primary to-orange-500 hover:from-orange-500 hover:to-primary disabled:opacity-50 disabled:cursor-not-allowed disabled:from-gray-600 disabled:to-gray-600 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Placing Order...
                </>
              ) : (
                <>
                  Place Order - ₹{total}
                </>
              )}
            </button>

            {(!locationChecked || distance === null) && (
              <p className="text-sm text-gray-400 text-center mt-3">
                Please check your distance first to place order
              </p>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

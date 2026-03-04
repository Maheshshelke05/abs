import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { CheckCircle2, Clock, Truck, Package, ChevronRight } from 'lucide-react';

interface Order {
  id: number;
  status: string;
  total_amount: number;
  created_at: string;
}

const STATUS_STEPS = [
  { status: 'Pending', icon: Clock, label: 'Order Received' },
  { status: 'Preparing', icon: Package, label: 'Preparing Food' },
  { status: 'Out for Delivery', icon: Truck, label: 'Out for Delivery' },
  { status: 'Delivered', icon: CheckCircle2, label: 'Delivered' },
];

export default function OrderStatus() {
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    const fetchOrder = () => {
      fetch('/api/orders')
        .then(res => res.json())
        .then(orders => {
          const found = orders.find((o: Order) => o.id === Number(id));
          setOrder(found);
        });
    };

    fetchOrder();
    const interval = setInterval(fetchOrder, 5000);
    return () => clearInterval(interval);
  }, [id]);

  if (!order) return <div className="p-8 text-center">Loading order status...</div>;

  const currentStepIndex = STATUS_STEPS.findIndex(s => s.status === order.status);

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 space-y-8">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/20 rounded-full mb-4">
          <CheckCircle2 size={40} className="text-primary" />
        </div>
        <h1 className="text-3xl font-bold">Order #{order.id}</h1>
        <p className="text-gray-400">Thank you for ordering from Shawarma House!</p>
      </div>

      <div className="glass p-8 rounded-3xl space-y-8">
        <div className="relative">
          {/* Progress Line */}
          <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-white/10" />
          
          <div className="space-y-12 relative">
            {STATUS_STEPS.map((step, index) => {
              const isCompleted = index <= currentStepIndex;
              const isCurrent = index === currentStepIndex;
              
              return (
                <div key={step.status} className="flex items-center gap-6">
                  <div className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                    isCompleted ? "bg-primary text-white" : "bg-white/10 text-gray-500"
                  }`}>
                    <step.icon size={24} />
                    {isCurrent && (
                      <motion.div 
                        layoutId="active-step"
                        className="absolute inset-0 rounded-full border-4 border-primary/30 animate-ping"
                      />
                    )}
                  </div>
                  <div>
                    <h3 className={`font-bold ${isCompleted ? "text-white" : "text-gray-500"}`}>
                      {step.label}
                    </h3>
                    <p className="text-sm text-gray-400">
                      {isCurrent ? "Currently in progress" : isCompleted ? "Completed" : "Waiting..."}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex justify-between items-center">
          <div>
            <p className="text-sm text-gray-400">Total Amount</p>
            <p className="text-xl font-bold text-primary">₹{order.total_amount}</p>
          </div>
          <Link 
            to="/menu" 
            className="flex items-center gap-2 text-white font-bold hover:text-primary transition-colors"
          >
            Order More
            <ChevronRight size={20} />
          </Link>
        </div>
      </div>
    </div>
  );
}

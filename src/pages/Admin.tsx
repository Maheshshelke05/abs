import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Package, ShoppingBag, CheckCircle2, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { MenuItem } from '../context/CartContext';

interface Order {
  id: number;
  customer_name: string;
  customer_phone: string;
  address: string;
  total_amount: number;
  status: string;
  payment_method: string;
  created_at: string;
}

export default function Admin() {
  const [activeTab, setActiveTab] = useState<'orders' | 'menu'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '',
    description: '',
    price: 0,
    category: 'Shawarma',
    image_url: '',
    is_veg: false
  });

  useEffect(() => {
    fetchOrders();
    fetchMenu();
  }, []);

  const fetchOrders = () => fetch('/api/orders').then(res => res.json()).then(setOrders);
  const fetchMenu = () => fetch('/api/menu').then(res => res.json()).then(setMenuItems);

  const updateOrderStatus = async (id: number, status: string) => {
    await fetch(`/api/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    toast.success('Status updated');
    fetchOrders();
  };

  const handleAddMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/admin/menu', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newItem)
    });
    toast.success('Item added');
    setShowAddModal(false);
    fetchMenu();
  };

  const deleteMenuItem = async (id: number) => {
    if (!confirm('Are you sure?')) return;
    await fetch(`/api/admin/menu/${id}`, { method: 'DELETE' });
    toast.success('Item removed');
    fetchMenu();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Admin <span className="text-primary">Panel</span></h1>
          <p className="text-gray-400">Manage your restaurant operations</p>
        </div>
        <div className="flex bg-white/5 p-1 rounded-xl">
          <button 
            onClick={() => setActiveTab('orders')}
            className={`px-6 py-2 rounded-lg font-bold transition-all ${activeTab === 'orders' ? "bg-primary text-white" : "text-gray-400"}`}
          >
            Orders
          </button>
          <button 
            onClick={() => setActiveTab('menu')}
            className={`px-6 py-2 rounded-lg font-bold transition-all ${activeTab === 'menu' ? "bg-primary text-white" : "text-gray-400"}`}
          >
            Menu
          </button>
        </div>
      </header>

      {activeTab === 'orders' ? (
        <div className="grid grid-cols-1 gap-4">
          {orders.map(order => (
            <div key={order.id} className="glass p-6 rounded-3xl flex flex-col md:flex-row justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="bg-primary/20 text-primary px-3 py-1 rounded-full text-xs font-bold">#{order.id}</span>
                  <h3 className="font-bold text-lg">{order.customer_name}</h3>
                </div>
                <p className="text-sm text-gray-400 flex items-center gap-2">
                  <ShoppingBag size={14} /> {order.address}
                </p>
                <p className="text-sm text-gray-400 flex items-center gap-2">
                  <Clock size={14} /> {new Date(order.created_at).toLocaleString()}
                </p>
              </div>
              
              <div className="flex flex-col md:items-end justify-between gap-4">
                <span className="text-xl font-black text-primary">₹{order.total_amount}</span>
                <div className="flex gap-2">
                  {['Pending', 'Preparing', 'Out for Delivery', 'Delivered'].map(status => (
                    <button
                      key={status}
                      onClick={() => updateOrderStatus(order.id, status)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        order.status === status 
                          ? "bg-primary text-white" 
                          : "bg-white/5 text-gray-500 hover:bg-white/10"
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-primary hover:bg-primary-dark px-6 py-3 rounded-xl font-bold transition-all"
          >
            <Plus size={20} /> Add New Item
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {menuItems.map(item => (
              <div key={item.id} className="glass rounded-3xl overflow-hidden flex flex-col">
                <img src={item.image_url} className="h-40 w-full object-cover" referrerPolicy="no-referrer" />
                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold">{item.name}</h3>
                    <span className="text-primary font-bold">₹{item.price}</span>
                  </div>
                  <p className="text-sm text-gray-400 line-clamp-2 mb-4">{item.description}</p>
                  <div className="mt-auto flex gap-2">
                    <button className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 p-2 rounded-lg text-sm font-bold">
                      <Edit2 size={16} /> Edit
                    </button>
                    <button 
                      onClick={() => deleteMenuItem(item.id)}
                      className="flex-1 flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 p-2 rounded-lg text-sm font-bold"
                    >
                      <Trash2 size={16} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="glass w-full max-w-md p-8 rounded-3xl space-y-6">
            <h2 className="text-2xl font-bold">Add Menu Item</h2>
            <form onSubmit={handleAddMenuItem} className="space-y-4">
              <input 
                required
                placeholder="Item Name"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary"
                onChange={e => setNewItem({...newItem, name: e.target.value})}
              />
              <textarea 
                placeholder="Description"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary"
                onChange={e => setNewItem({...newItem, description: e.target.value})}
              />
              <div className="grid grid-cols-2 gap-4">
                <input 
                  required
                  type="number"
                  placeholder="Price"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary"
                  onChange={e => setNewItem({...newItem, price: Number(e.target.value)})}
                />
                <select 
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary"
                  onChange={e => setNewItem({...newItem, category: e.target.value})}
                >
                  <option value="Shawarma">Shawarma</option>
                  <option value="Momos">Momos</option>
                  <option value="Special Omelette">Special Omelette</option>
                  <option value="Peri Peri">Peri Peri</option>
                </select>
              </div>
              <input 
                placeholder="Image URL"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary"
                onChange={e => setNewItem({...newItem, image_url: e.target.value})}
              />
              <label className="flex items-center gap-2 text-sm text-gray-400">
                <input 
                  type="checkbox"
                  onChange={e => setNewItem({...newItem, is_veg: e.target.checked})}
                />
                Is Vegetarian?
              </label>
              <div className="flex gap-4 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 glass rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

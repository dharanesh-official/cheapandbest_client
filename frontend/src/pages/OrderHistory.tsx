import React, { useState, useEffect } from 'react';
import { useAuth, API_URL } from '../context/AuthContext';
import { Package, Clock, DollarSign, Calendar, Eye, FileText, Info } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';

interface OrderItem {
  id: number;
  product_id: number;
  quantity: number;
  price: number;
  product_name: string;
  image_url: string;
}

interface Order {
  id: number;
  total: number;
  status: 'Pending' | 'Processing' | 'Completed' | 'Cancelled';
  shipping_address: string;
  created_at: string;
  items: OrderItem[];
}

const OrderHistory: React.FC = () => {
  const { user, token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  if (!user) {
    return <Navigate to="/login?redirect=orders" replace />;
  }

  useEffect(() => {
    const fetchOrderHistory = async () => {
      try {
        const res = await fetch(`${API_URL}/orders/history`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setOrders(data);
        }
      } catch (err) {
        console.error('Failed to load order history:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrderHistory();
  }, [token]);

  const getStatusBadgeClass = (status: Order['status']) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Processing':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Completed':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'Cancelled':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-luxury-beige flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-luxury-gold"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <h1 className="font-serif-luxury text-3xl text-luxury-black font-light uppercase tracking-wider">
        Your Order History
      </h1>

      {orders.length === 0 ? (
        <div className="text-center py-20 bg-white border border-gray-100 rounded-sm space-y-4">
          <Package className="h-12 w-12 text-gray-300 mx-auto" />
          <h3 className="font-serif-luxury text-xl font-bold text-luxury-black">No Orders Found</h3>
          <p className="text-gray-500 text-sm max-w-sm mx-auto">You haven't placed any boutique product orders yet.</p>
          <Link
            to="/products"
            className="inline-block bg-luxury-black text-white px-6 py-2.5 text-xs font-semibold tracking-wider hover:bg-luxury-gold hover:text-luxury-black transition-colors duration-300 rounded-sm uppercase"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white border border-gray-100 rounded-sm shadow-sm overflow-hidden"
            >
              {/* Order Meta Header */}
              <div className="bg-luxury-beige p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs sm:text-sm font-sans-luxury">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 flex-grow">
                  <div>
                    <p className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">Order Number</p>
                    <p className="font-semibold text-luxury-black mt-1">#MB-{1000 + order.id}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">Date Placed</p>
                    <p className="font-semibold text-gray-700 mt-1">{formatDate(order.created_at)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">Total Bill</p>
                    <p className="font-bold text-luxury-black mt-1">${order.total.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">Status</p>
                    <span className={`inline-block px-2.5 py-0.5 mt-1 rounded-full text-[10px] font-bold tracking-wider uppercase border ${getStatusBadgeClass(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Shipping address details */}
              <div className="px-6 py-3 bg-gray-50 border-b border-gray-50 text-xs text-gray-500 font-sans-luxury flex items-center">
                <span className="font-bold uppercase tracking-wider mr-2 text-[10px]">Shipping Address:</span>
                <span>{order.shipping_address}</span>
              </div>

              {/* Order Items list */}
              <div className="divide-y divide-gray-50 px-6">
                {order.items.map((item) => (
                  <div key={item.id} className="py-5 flex items-center justify-between gap-6">
                    <div className="flex items-center space-x-4">
                      <img
                        src={item.image_url}
                        alt={item.product_name}
                        className="w-14 h-14 object-cover border border-gray-100 rounded-sm"
                      />
                      <div>
                        <h4 className="font-serif-luxury text-sm font-bold text-luxury-black">
                          <Link to={`/products/${item.product_id}`} className="hover:text-luxury-gold">
                            {item.product_name}
                          </Link>
                        </h4>
                        <p className="text-xs text-gray-400 mt-1">Quantity: {item.quantity} &times; ${item.price.toFixed(2)}</p>
                      </div>
                    </div>
                    <span className="font-semibold text-luxury-black text-sm">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;

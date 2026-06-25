import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth, API_URL } from '../context/AuthContext';
import { CreditCard, MapPin, Sparkles, CheckCircle, ShieldCheck } from 'lucide-react';

const Checkout: React.FC = () => {
  const { cart, cartTotal, clearCart } = useCart();
  const { user, token } = useAuth();
  const navigate = useNavigate();

  // Form states
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [zip, setZip] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // If cart is empty, redirect back to cart
  if (cart.length === 0 && !success) {
    return <Navigate to="/cart" replace />;
  }

  // Double check authorization
  if (!user) {
    return <Navigate to="/login?redirect=checkout" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const fullAddress = `${address}, ${city}, ZIP: ${zip}`;
    const cartPayload = cart.map(item => ({
      id: item.id,
      quantity: item.quantity
    }));

    try {
      const res = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          shipping_address: fullAddress,
          cart: cartPayload
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit order.');
      }

      // Success! Clear cart, show success screen
      clearCart();
      setSuccess(true);
    } catch (err: any) {
      console.error('Checkout submit error:', err);
      setError(err.message || 'Checkout failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-6 animate-fade-in">
        <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
        <h2 className="font-serif-luxury text-3xl text-luxury-black font-light uppercase tracking-wider">
          ORDER PLACED SUCCESSFULLY
        </h2>
        <p className="text-gray-500 text-sm leading-relaxed max-w-md mx-auto">
          Thank you for your purchase! We have received your order details and are preparing your shipment. You can track progress in your order log.
        </p>
        <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => navigate('/orders')}
            className="bg-luxury-black text-white hover:bg-luxury-gold hover:text-luxury-black px-8 py-3.5 text-xs font-semibold tracking-widest transition-all duration-300 uppercase rounded-sm"
          >
            View Order History
          </button>
          <button
            onClick={() => navigate('/products')}
            className="border border-luxury-gold text-luxury-gold hover:bg-luxury-gold hover:text-luxury-black px-8 py-3.5 text-xs font-semibold tracking-widest transition-all duration-300 uppercase rounded-sm"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <h1 className="font-serif-luxury text-3xl text-luxury-black font-light uppercase tracking-wider">
        Secure Checkout
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Checkout Form Inputs (8 columns) */}
        <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-8">
          {/* Shipping Address details */}
          <div className="bg-white border border-gray-100 p-8 rounded-sm space-y-6">
            <h2 className="font-serif-luxury text-lg text-luxury-black font-bold uppercase tracking-wider flex items-center gap-2 border-b border-gray-50 pb-3">
              <MapPin className="h-5 w-5 text-luxury-gold" />
              <span>Shipping Information</span>
            </h2>

            <div className="grid grid-cols-1 gap-6">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Street Address *</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Apartment, suite, unit, 100 Broadway"
                  className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm transition-colors duration-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">City *</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. New York"
                    className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm transition-colors duration-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">ZIP / Postal Code *</label>
                  <input
                    type="text"
                    required
                    value={zip}
                    onChange={(e) => setZip(e.target.value)}
                    placeholder="e.g. 10001"
                    className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm transition-colors duration-200"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Payment Gateway (Simulated) */}
          <div className="bg-white border border-gray-100 p-8 rounded-sm space-y-6">
            <h2 className="font-serif-luxury text-lg text-luxury-black font-bold uppercase tracking-wider flex items-center gap-2 border-b border-gray-50 pb-3">
              <CreditCard className="h-5 w-5 text-luxury-gold" />
              <span>Payment Details (Simulated)</span>
            </h2>

            <div className="grid grid-cols-1 gap-6">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Cardholder Name *</label>
                <input
                  type="text"
                  required
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm transition-colors duration-200"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Card Number *</label>
                <input
                  type="text"
                  required
                  maxLength={16}
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 4111222233334444"
                  className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm transition-colors duration-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Expiry Date *</label>
                  <input
                    type="text"
                    required
                    placeholder="MM/YY"
                    maxLength={5}
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm transition-colors duration-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">CVV Security Code *</label>
                  <input
                    type="password"
                    required
                    maxLength={3}
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                    placeholder="e.g. 123"
                    className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm transition-colors duration-200"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button & Error warnings */}
          {error && (
            <div className="bg-red-50 text-red-500 text-xs p-4 rounded-sm font-semibold">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-luxury-black hover:bg-luxury-gold hover:text-luxury-black text-white font-semibold text-xs tracking-widest py-4 uppercase transition-all duration-300 rounded-sm flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4 text-luxury-gold" />
                <span>Confirm Purchase (${cartTotal.toFixed(2)})</span>
              </>
            )}
          </button>
        </form>

        {/* Cart items preview list (4 columns) */}
        <div className="lg:col-span-4 bg-white border border-gray-100 p-8 rounded-sm space-y-6">
          <h2 className="font-serif-luxury text-lg text-luxury-black font-bold uppercase tracking-wider border-b border-gray-50 pb-3">
            Your Order
          </h2>

          <div className="divide-y divide-gray-50">
            {cart.map((item) => (
              <div key={item.id} className="py-4 flex justify-between items-center text-sm">
                <div className="space-y-1 pr-4">
                  <p className="font-semibold text-luxury-black text-xs line-clamp-1">{item.name}</p>
                  <p className="text-[10px] text-gray-400">Qty: {item.quantity} &times; ${item.price.toFixed(2)}</p>
                </div>
                <span className="font-semibold text-luxury-black shrink-0">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-100 pt-6 space-y-4 font-sans-luxury text-sm">
            <div className="flex justify-between">
              <span>Items Total</span>
              <span className="text-luxury-black font-semibold">${cartTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span className="text-green-600 font-semibold uppercase text-xs">Free</span>
            </div>
            <div className="border-t border-gray-50 pt-4 flex justify-between text-base font-bold text-luxury-black">
              <span>Total Price</span>
              <span>${cartTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;

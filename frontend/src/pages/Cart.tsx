import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Trash2, ShoppingBag, Plus, Minus, ArrowRight, ShoppingCart, ShieldAlert } from 'lucide-react';

const Cart: React.FC = () => {
  const { cart, updateQuantity, removeFromCart, cartTotal, cartCount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckoutRedirect = () => {
    if (user) {
      navigate('/checkout');
    } else {
      // Force login first, appending redirect destination
      navigate('/login?redirect=checkout');
    }
  };

  const handleQuantityAdjust = (id: number, currentQty: number, offset: number) => {
    updateQuantity(id, currentQty + offset);
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-6">
        <ShoppingCart className="h-16 w-16 text-gray-300 mx-auto" />
        <h2 className="font-serif-luxury text-3xl text-luxury-black font-light">Your Shopping Bag is Empty</h2>
        <p className="text-gray-500 text-sm">You haven't added any luxury hair or skincare products yet.</p>
        <Link
          to="/products"
          className="inline-block bg-luxury-black text-white px-8 py-3.5 text-xs tracking-wider uppercase font-semibold hover:bg-luxury-gold hover:text-luxury-black transition-colors duration-300 rounded-sm"
        >
          Explore Boutique
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <h1 className="font-serif-luxury text-3xl text-luxury-black font-light uppercase tracking-wider">
        Your Shopping Bag
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Cart Items List (8 columns) */}
        <div className="lg:col-span-8 space-y-4">
          {cart.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-gray-100 p-6 rounded-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6"
            >
              {/* Product Thumbnail & Name */}
              <div className="flex items-center space-x-4">
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="w-20 h-20 object-cover border border-gray-100 rounded-sm"
                />
                <div className="space-y-1">
                  <h3 className="font-serif-luxury text-sm sm:text-base font-bold text-luxury-black">
                    <Link to={`/products/${item.id}`} className="hover:text-luxury-gold">
                      {item.name}
                    </Link>
                  </h3>
                  <p className="text-xs text-gray-400">Unit Price: ${item.price.toFixed(2)}</p>
                </div>
              </div>

              {/* Adjust Qty & Total Price */}
              <div className="flex items-center justify-between sm:justify-end gap-12">
                {/* Quantity Control */}
                <div className="flex items-center border border-gray-200 rounded-sm bg-luxury-beige">
                  <button
                    onClick={() => handleQuantityAdjust(item.id, item.quantity, -1)}
                    className="p-1.5 text-gray-500 hover:text-luxury-black cursor-pointer"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="px-3 text-xs font-semibold text-luxury-black">{item.quantity}</span>
                  <button
                    onClick={() => handleQuantityAdjust(item.id, item.quantity, 1)}
                    disabled={item.quantity >= item.inventory}
                    className="p-1.5 text-gray-500 hover:text-luxury-black disabled:opacity-30 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>

                {/* Subtotal */}
                <span className="font-semibold text-luxury-black text-sm sm:text-base">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>

                {/* Delete button */}
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors duration-200 p-2 cursor-pointer"
                  title="Remove item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary Pane (4 columns) */}
        <div className="lg:col-span-4 bg-white border border-gray-100 p-8 rounded-sm space-y-6">
          <h2 className="font-serif-luxury text-xl text-luxury-black font-light uppercase tracking-wider border-b border-gray-50 pb-4">
            Order Summary
          </h2>

          <div className="space-y-4 text-sm text-gray-600 font-sans-luxury">
            <div className="flex justify-between">
              <span>Items Subtotal ({cartCount})</span>
              <span className="text-luxury-black font-semibold">${cartTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping Fee</span>
              <span className="text-green-600 font-semibold uppercase text-xs">Complimentary</span>
            </div>
            <div className="flex justify-between">
              <span>Estimated Tax</span>
              <span className="text-luxury-black font-semibold">$0.00</span>
            </div>
            
            <div className="h-[1px] bg-gray-100 my-4" />

            <div className="flex justify-between text-base text-luxury-black font-bold">
              <span>Total Price</span>
              <span className="text-lg">${cartTotal.toFixed(2)}</span>
            </div>
          </div>

          {!user && (
            <div className="flex items-start gap-2 bg-amber-50 text-amber-800 p-3 rounded-sm text-xs leading-normal">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
              <span>Authentication required. You will be prompted to login/register before finalized checkout.</span>
            </div>
          )}

          <button
            onClick={handleCheckoutRedirect}
            className="w-full bg-luxury-black hover:bg-luxury-gold hover:text-luxury-black text-white font-semibold text-xs tracking-widest py-4 uppercase transition-all duration-300 rounded-sm flex items-center justify-center space-x-2 cursor-pointer"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;

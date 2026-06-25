import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { API_URL } from '../context/AuthContext';
import { ArrowLeft, ShoppingBag, Minus, Plus, AlertTriangle, ShieldCheck } from 'lucide-react';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url: string;
  inventory: number;
  category: string;
}

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; isError: boolean } | null>(null);

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        const res = await fetch(`${API_URL}/products/${id}`);
        if (!res.ok) {
          throw new Error('Product not found.');
        }
        const data = await res.json();
        setProduct(data);
      } catch (err: any) {
        console.error('Fetch product detail error:', err);
        setError(err.message || 'Failed to load product.');
      } finally {
        setLoading(false);
      }
    };
    fetchProductDetails();
  }, [id]);

  const handleQuantityChange = (val: number) => {
    if (!product) return;
    const newQty = quantity + val;
    if (newQty >= 1 && newQty <= product.inventory) {
      setQuantity(newQty);
    }
  };

  const handleAdd = () => {
    if (!product) return;
    const res = addToCart(product, quantity);
    setFeedback({ text: res.message, isError: !res.success });
    setTimeout(() => setFeedback(null), 4000);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-luxury-beige flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-luxury-gold"></div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-6">
        <AlertTriangle className="h-16 w-16 text-amber-500 mx-auto" />
        <h2 className="font-serif-luxury text-3xl text-luxury-black font-light">Product Not Found</h2>
        <p className="text-gray-500 text-sm">The product page you are trying to view does not exist or has been removed.</p>
        <Link
          to="/products"
          className="inline-block bg-luxury-black text-white px-8 py-3 text-xs tracking-wider uppercase font-semibold hover:bg-luxury-gold hover:text-luxury-black transition-colors duration-300 rounded-sm"
        >
          Return to Boutique
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Back Button */}
      <div>
        <button
          onClick={() => navigate('/products')}
          className="flex items-center space-x-2 text-gray-500 hover:text-luxury-black text-sm font-semibold transition-colors duration-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Boutique</span>
        </button>
      </div>

      {/* Product Detail Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-start bg-white p-8 md:p-12 border border-gray-100 rounded-sm">
        {/* Product Image */}
        <div className="bg-gray-50 rounded-sm overflow-hidden h-[450px] w-full border border-gray-100">
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Product Meta & Actions */}
        <div className="space-y-6">
          <div className="space-y-2">
            <span className="text-xs uppercase text-luxury-gold-dark tracking-[0.2em] font-semibold block">
              {product.category}
            </span>
            <h1 className="font-serif-luxury text-3xl md:text-4xl text-luxury-black font-light leading-tight">
              {product.name}
            </h1>
            <p className="text-2xl text-luxury-black font-semibold font-sans-luxury pt-2">
              ${product.price.toFixed(2)}
            </p>
          </div>

          <div className="h-[1px] bg-gray-100" />

          {/* Description */}
          <div className="space-y-2">
            <h3 className="text-xs uppercase text-gray-400 font-bold tracking-wider font-sans-luxury">Description</h3>
            <p className="text-gray-600 text-sm leading-relaxed font-sans-luxury">
              {product.description}
            </p>
          </div>

          {/* Stock Availability */}
          <div className="space-y-1">
            <h3 className="text-xs uppercase text-gray-400 font-bold tracking-wider font-sans-luxury">Availability</h3>
            {product.inventory === 0 ? (
              <span className="inline-block text-red-500 text-xs font-semibold bg-red-50 px-3 py-1 rounded-sm mt-1 uppercase tracking-wider">
                Out of Stock
              </span>
            ) : product.inventory < 5 ? (
              <span className="inline-block text-amber-600 text-xs font-semibold bg-amber-50 px-3 py-1 rounded-sm mt-1 uppercase tracking-wider animate-pulse">
                Low Stock: Only {product.inventory} items remaining
              </span>
            ) : (
              <span className="inline-block text-green-600 text-xs font-semibold bg-green-50 px-3 py-1 rounded-sm mt-1 uppercase tracking-wider">
                In Stock ({product.inventory} available)
              </span>
            )}
          </div>

          {/* Quantity and Cart buttons */}
          {product.inventory > 0 && (
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div className="flex items-center space-x-6">
                <span className="text-xs uppercase text-gray-400 font-bold tracking-wider font-sans-luxury">Quantity</span>
                <div className="flex items-center border border-gray-200 rounded-sm bg-luxury-beige">
                  <button
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1}
                    className="p-2 text-gray-500 hover:text-luxury-black disabled:opacity-30 cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-4 py-1 text-sm font-semibold text-luxury-black">{quantity}</span>
                  <button
                    onClick={() => handleQuantityChange(1)}
                    disabled={quantity >= product.inventory}
                    className="p-2 text-gray-500 hover:text-luxury-black disabled:opacity-30 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <button
                  onClick={handleAdd}
                  className="flex-grow bg-luxury-black hover:bg-luxury-gold hover:text-luxury-black text-white font-semibold text-xs tracking-widest py-4 uppercase transition-all duration-300 rounded-sm flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Add To Cart</span>
                </button>
              </div>

              {feedback && (
                <div className={`p-3 text-xs text-center font-semibold rounded-sm animate-fade-in ${
                  feedback.isError ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-600'
                }`}>
                  {feedback.text}
                </div>
              )}
            </div>
          )}

          {/* Guarantee Badges */}
          <div className="flex items-center space-x-3 text-xs text-gray-400 pt-6 border-t border-gray-100">
            <ShieldCheck className="h-5 w-5 text-luxury-gold shrink-0" />
            <span>Maison Quality Guarantee. 100% genuine formulation, chemical-free organic compounds.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;

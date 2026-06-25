import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { API_URL } from '../context/AuthContext';
import { Search, SlidersHorizontal, ShoppingBag, Eye, Info } from 'lucide-react';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url: string;
  inventory: number;
  category: string;
}

const Products: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  
  const { addToCart } = useCart();
  const [feedbackMsg, setFeedbackMsg] = useState<{ id: number; text: string; isError: boolean } | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`${API_URL}/products`);
        if (res.ok) {
          const data = await res.json();
          setProducts(data);
        }
      } catch (err) {
        console.error('Failed to load products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleAddToCart = (product: Product) => {
    const res = addToCart(product, 1);
    setFeedbackMsg({ id: product.id, text: res.message, isError: !res.success });
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  // Get unique categories
  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];

  // Filtering logic
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Sorting logic
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    return b.id - a.id; // Default: Newest
  });

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-luxury-beige flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-luxury-gold"></div>
      </div>
    );
  }

  return (
    <div className="pb-24 space-y-12">
      {/* Page Header */}
      <section className="relative bg-luxury-black py-16 text-center text-white">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1608248597481-496100c80836?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center opacity-25" />
        <div className="relative max-w-4xl mx-auto px-4 space-y-3">
          <p className="text-luxury-gold text-xs tracking-[0.4em] uppercase font-semibold">Premium E-Store</p>
          <h1 className="font-serif-luxury text-4xl sm:text-5xl tracking-wide uppercase font-light">
            Salon Boutique
          </h1>
          <div className="h-[1px] w-20 bg-luxury-gold mx-auto" />
        </div>
      </section>

      {/* Filter and Search Controls */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-gray-100 p-6 rounded-sm shadow-sm space-y-6 md:space-y-0 md:flex md:items-center md:justify-between md:gap-6">
          {/* Search bar */}
          <div className="relative flex-grow max-w-md">
            <Search className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search premium products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none pl-10 pr-4 py-3 text-sm rounded-sm transition-colors duration-200"
            />
          </div>

          {/* Filters & Sorting */}
          <div className="flex flex-wrap items-center gap-4">
            {/* Category Select */}
            <div className="flex items-center space-x-2">
              <SlidersHorizontal className="h-4 w-4 text-luxury-gold" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none px-4 py-2.5 text-xs font-semibold tracking-wider uppercase rounded-sm cursor-pointer"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Sort Select */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none px-4 py-2.5 text-xs font-semibold tracking-wider uppercase rounded-sm cursor-pointer"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {sortedProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {sortedProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white border border-gray-100 hover:shadow-lg transition-all duration-300 rounded-sm overflow-hidden flex flex-col group relative"
              >
                {/* Product Image */}
                <div className="relative overflow-hidden h-72 bg-gray-50">
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {/* Action Overlay */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-3">
                    <Link
                      to={`/products/${product.id}`}
                      className="bg-white text-luxury-black p-3 rounded-full hover:bg-luxury-gold hover:text-luxury-black transition-colors duration-250"
                    >
                      <Eye className="h-5 w-5" />
                    </Link>
                    {product.inventory > 0 ? (
                      <button
                        onClick={() => handleAddToCart(product)}
                        className="bg-white text-luxury-black p-3 rounded-full hover:bg-luxury-gold hover:text-luxury-black transition-colors duration-250 cursor-pointer"
                      >
                        <ShoppingBag className="h-5 w-5" />
                      </button>
                    ) : null}
                  </div>
                </div>

                {/* Card Details */}
                <div className="p-6 space-y-3 flex-grow flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase text-luxury-gold-dark tracking-widest font-semibold block">
                      {product.category}
                    </span>
                    <h3 className="font-serif-luxury text-base font-bold text-luxury-black hover:text-luxury-gold truncate">
                      <Link to={`/products/${product.id}`}>{product.name}</Link>
                    </h3>
                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>
                  </div>

                  {/* Stock & Prices */}
                  <div className="pt-4 border-t border-gray-50 mt-4 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-luxury-black font-semibold text-lg">${product.price.toFixed(2)}</span>
                      {product.inventory === 0 ? (
                        <span className="text-red-500 text-[10px] font-bold tracking-wider uppercase bg-red-50 px-2 py-0.5 rounded-sm">
                          Out of stock
                        </span>
                      ) : product.inventory < 5 ? (
                        <span className="text-amber-600 text-[10px] font-bold tracking-wider uppercase bg-amber-50 px-2 py-0.5 rounded-sm animate-pulse">
                          Only {product.inventory} left
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs">{product.inventory} in stock</span>
                      )}
                    </div>

                    {/* Quick Toast feedback inside card */}
                    {feedbackMsg && feedbackMsg.id === product.id && (
                      <div className={`text-[10px] text-center p-2 rounded-sm font-semibold animate-fade-in ${
                        feedbackMsg.isError ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-600'
                      }`}>
                        {feedbackMsg.text}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white border border-gray-100 rounded-sm">
            <Info className="h-10 w-10 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400 font-sans-luxury text-sm">No products found matching your search criteria.</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default Products;

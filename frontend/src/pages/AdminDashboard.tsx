import React, { useState, useEffect } from 'react';
import { useAuth, API_URL } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import {
  BarChart3, Image, ShoppingBag, Edit3, ClipboardList, Plus, Trash2, Edit, Save, RefreshCw, X, AlertTriangle, ShieldCheck
} from 'lucide-react';

interface Stats {
  totalSales: number;
  totalOrders: number;
  totalUsers: number;
  totalProducts: number;
  statusCounts: { status: string; count: number; revenue: number }[];
  lowStock: { id: number; name: string; inventory: number; category: string }[];
  recentOrders: { id: number; total: number; status: string; created_at: string; customer_name: string }[];
}

interface Slide {
  id: number;
  image_url: string;
  title: string;
  subtitle: string;
  display_order: number;
}

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url: string;
  inventory: number;
  category: string;
}

interface OrderItem {
  id: number;
  product_id: number;
  quantity: number;
  price: number;
  product_name: string;
}

interface Order {
  id: number;
  total: number;
  status: string;
  shipping_address: string;
  created_at: string;
  customer_name: string;
  customer_email: string;
  items: OrderItem[];
}

const AdminDashboard: React.FC = () => {
  const { user, token } = useAuth();
  
  // Protect admin page
  if (!user || user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  const [activeTab, setActiveTab] = useState<'overview' | 'slider' | 'products' | 'content' | 'orders'>('overview');
  
  // Dynamic state stores
  const [stats, setStats] = useState<Stats | null>(null);
  const [slides, setSlides] = useState<Slide[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [content, setContent] = useState<any>({});
  const [services, setServices] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ text: string; isError: boolean } | null>(null);

  // Forms / Dialogs states
  const [slideForm, setSlideForm] = useState({ id: 0, image_url: '', title: '', subtitle: '', display_order: 0, isEdit: false });
  const [productForm, setProductForm] = useState({ id: 0, name: '', description: '', price: 0, image_url: '', inventory: 0, category: 'Haircare', isEdit: false });

  // Fetch dashboard data based on active tab
  useEffect(() => {
    fetchTabData();
  }, [activeTab]);

  const fetchTabData = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      
      if (activeTab === 'overview') {
        const res = await fetch(`${API_URL}/stats`, { headers });
        if (res.ok) setStats(await res.json());
      } else if (activeTab === 'slider') {
        const res = await fetch(`${API_URL}/slider`);
        if (res.ok) setSlides(await res.json());
      } else if (activeTab === 'products') {
        const res = await fetch(`${API_URL}/products`);
        if (res.ok) setProducts(await res.json());
      } else if (activeTab === 'orders') {
        const res = await fetch(`${API_URL}/orders`, { headers });
        if (res.ok) setOrders(await res.json());
      } else if (activeTab === 'content') {
        const res = await fetch(`${API_URL}/content`);
        if (res.ok) {
          const data = await res.json();
          setContent(data);
          if (data.services_list) {
            setServices(JSON.parse(data.services_list));
          }
        }
      }
    } catch (err) {
      console.error('Fetch data error:', err);
      showFeedback('Failed to load database records.', true);
    } finally {
      setLoading(false);
    }
  };

  const showFeedback = (text: string, isError = false) => {
    setFeedback({ text, isError });
    setTimeout(() => setFeedback(null), 4000);
  };

  // Slider operations
  const handleSaveSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = slideForm.isEdit ? `${API_URL}/slider/${slideForm.id}` : `${API_URL}/slider`;
      const method = slideForm.isEdit ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(slideForm)
      });
      
      if (res.ok) {
        showFeedback(slideForm.isEdit ? 'Slide details updated.' : 'New slide added.');
        setSlideForm({ id: 0, image_url: '', title: '', subtitle: '', display_order: 0, isEdit: false });
        fetchTabData();
      } else {
        const data = await res.json();
        showFeedback(data.error || 'Failed to save slide.', true);
      }
    } catch (err) {
      showFeedback('Error saving slide.', true);
    }
  };

  const handleDeleteSlide = async (id: number) => {
    if (!window.confirm('Delete this slider photo?')) return;
    try {
      const res = await fetch(`${API_URL}/slider/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        showFeedback('Slide deleted.');
        fetchTabData();
      }
    } catch (err) {
      showFeedback('Error deleting slide.', true);
    }
  };

  const handleSlideReorder = async (id: number, direction: 'up' | 'down') => {
    const idx = slides.findIndex(s => s.id === id);
    if (idx === -1) return;
    
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= slides.length) return;

    const list = [...slides];
    // Swap display order
    const temp = list[idx].display_order;
    list[idx].display_order = list[targetIdx].display_order;
    list[targetIdx].display_order = temp;

    try {
      const res = await fetch(`${API_URL}/slider/reorder`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          reorders: list.map(s => ({ id: s.id, display_order: s.display_order }))
        })
      });
      if (res.ok) {
        showFeedback('Slider display order updated.');
        fetchTabData();
      }
    } catch (e) {
      showFeedback('Reordering failed.', true);
    }
  };

  // Product operations
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = productForm.isEdit ? `${API_URL}/products/${productForm.id}` : `${API_URL}/products`;
      const method = productForm.isEdit ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(productForm)
      });
      
      if (res.ok) {
        showFeedback(productForm.isEdit ? 'Product updated.' : 'Product created.');
        setProductForm({ id: 0, name: '', description: '', price: 0, image_url: '', inventory: 0, category: 'Haircare', isEdit: false });
        fetchTabData();
      } else {
        const data = await res.json();
        showFeedback(data.error || 'Failed to save product.', true);
      }
    } catch (err) {
      showFeedback('Error saving product.', true);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!window.confirm('Delete this product from catalog?')) return;
    try {
      const res = await fetch(`${API_URL}/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        showFeedback('Product deleted.');
        fetchTabData();
      }
    } catch (err) {
      showFeedback('Error deleting product.', true);
    }
  };

  // Content settings updates
  const handleSaveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/content`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          ...content,
          services_list: JSON.stringify(services)
        })
      });
      if (res.ok) {
        showFeedback('Website content updated successfully.');
        fetchTabData();
      }
    } catch (err) {
      showFeedback('Failed to update content details.', true);
    }
  };

  const handleServiceChange = (index: number, field: string, val: any) => {
    const updated = [...services];
    updated[index] = { ...updated[index], [field]: val };
    setServices(updated);
  };

  // Order Operations
  const handleUpdateOrderStatus = async (id: number, status: string) => {
    try {
      const res = await fetch(`${API_URL}/orders/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ status })
      });
      
      const data = await res.json();
      if (res.ok) {
        showFeedback(`Order #${id} status changed to ${status}.`);
        fetchTabData();
      } else {
        showFeedback(data.error || 'Failed to update order.', true);
      }
    } catch (err) {
      showFeedback('Error updating status.', true);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 font-sans-luxury">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <span className="text-xs text-luxury-gold-dark font-bold uppercase tracking-widest flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-luxury-gold" />
            <span>Maison Administration</span>
          </span>
          <h1 className="font-serif-luxury text-3xl text-luxury-black font-light uppercase tracking-wider mt-1">
            Admin Panel
          </h1>
        </div>
        
        {/* Refresh button */}
        <button
          onClick={fetchTabData}
          className="flex items-center space-x-2 border border-gray-200 hover:border-luxury-gold text-gray-500 hover:text-luxury-black px-4 py-2 text-xs font-semibold rounded-sm tracking-wider uppercase transition-colors duration-250 cursor-pointer self-start sm:self-auto bg-white"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Refresh Files</span>
        </button>
      </div>

      {/* Tabs list */}
      <div className="flex flex-wrap border-b border-gray-200 gap-1 bg-white p-1 rounded-t-sm">
        {[
          { id: 'overview', name: 'Overview', icon: BarChart3 },
          { id: 'slider', name: 'Home Slides', icon: Image },
          { id: 'products', name: 'Boutique Products', icon: ShoppingBag },
          { id: 'content', name: 'Copywriting settings', icon: Edit3 },
          { id: 'orders', name: 'Customer Orders', icon: ClipboardList }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-6 py-3.5 text-xs font-semibold tracking-wider uppercase border-b-2 transition-all duration-300 cursor-pointer ${
                activeTab === tab.id
                  ? 'border-luxury-gold text-luxury-black bg-luxury-beige/40'
                  : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.name}</span>
            </button>
          );
        })}
      </div>

      {/* Admin feedback alerts */}
      {feedback && (
        <div className={`p-4 text-xs font-semibold rounded-sm animate-fade-in ${
          feedback.isError ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-600'
        }`}>
          {feedback.text}
        </div>
      )}

      {/* Tab Contents */}
      {loading ? (
        <div className="min-h-[40vh] bg-white border border-gray-100 flex items-center justify-center rounded-b-sm">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-luxury-gold"></div>
        </div>
      ) : (
        <div className="bg-white border border-gray-100 p-8 rounded-b-sm min-h-[40vh]">
          {/* Tab 1: Overview */}
          {activeTab === 'overview' && stats && (
            <div className="space-y-10 animate-fade-in">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-luxury-beige/30 p-6 rounded-sm border border-luxury-cream">
                  <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Total Revenue</p>
                  <p className="text-3xl font-serif-luxury text-luxury-black font-light mt-2">${stats.totalSales.toFixed(2)}</p>
                </div>
                <div className="bg-luxury-beige/30 p-6 rounded-sm border border-luxury-cream">
                  <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Placed Orders</p>
                  <p className="text-3xl font-serif-luxury text-luxury-black font-light mt-2">{stats.totalOrders}</p>
                </div>
                <div className="bg-luxury-beige/30 p-6 rounded-sm border border-luxury-cream">
                  <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Registered Clients</p>
                  <p className="text-3xl font-serif-luxury text-luxury-black font-light mt-2">{stats.totalUsers}</p>
                </div>
                <div className="bg-luxury-beige/30 p-6 rounded-sm border border-luxury-cream">
                  <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Catalog Products</p>
                  <p className="text-3xl font-serif-luxury text-luxury-black font-light mt-2">{stats.totalProducts}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                {/* Low Stock Alerts */}
                <div className="border border-gray-100 rounded-sm p-6 space-y-4">
                  <h3 className="font-serif-luxury text-lg font-bold text-luxury-black uppercase tracking-wider flex items-center gap-2 border-b border-gray-50 pb-2">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    <span>Low Stock Alerts</span>
                  </h3>
                  
                  {stats.lowStock.length > 0 ? (
                    <div className="divide-y divide-gray-50 text-xs sm:text-sm">
                      {stats.lowStock.map(p => (
                        <div key={p.id} className="py-3 flex justify-between items-center">
                          <div>
                            <p className="font-semibold text-luxury-black">{p.name}</p>
                            <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-0.5">{p.category}</p>
                          </div>
                          <span className="font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-sm">
                            {p.inventory} left
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-400 py-4 text-center">All product inventory levels are healthy.</p>
                  )}
                </div>

                {/* Recent Orders Log */}
                <div className="border border-gray-100 rounded-sm p-6 space-y-4">
                  <h3 className="font-serif-luxury text-lg font-bold text-luxury-black uppercase tracking-wider flex items-center gap-2 border-b border-gray-50 pb-2">
                    <ClipboardList className="h-5 w-5 text-luxury-gold" />
                    <span>Recent Sales</span>
                  </h3>
                  
                  {stats.recentOrders.length > 0 ? (
                    <div className="divide-y divide-gray-50 text-xs sm:text-sm">
                      {stats.recentOrders.map(o => (
                        <div key={o.id} className="py-3 flex justify-between items-center">
                          <div>
                            <p className="font-semibold text-luxury-black">Order #MB-{1000 + o.id}</p>
                            <p className="text-[10px] text-gray-400 mt-0.5">By {o.customer_name}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-luxury-black">${o.total.toFixed(2)}</p>
                            <span className="text-[9px] uppercase tracking-wider font-semibold text-gray-400 mt-0.5 block">{o.status}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-400 py-4 text-center">No orders registered in the system.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Slider Management */}
          {activeTab === 'slider' && (
            <div className="space-y-10 animate-fade-in">
              {/* Form to add/edit slides */}
              <form onSubmit={handleSaveSlide} className="bg-luxury-beige/30 p-6 rounded-sm border border-luxury-cream space-y-4">
                <h3 className="font-serif-luxury text-sm font-bold uppercase tracking-wider text-luxury-gold-dark">
                  {slideForm.isEdit ? 'Edit Hero Photo' : 'Upload Slider Image'}
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1.5">Image URL *</label>
                    <input
                      type="text"
                      required
                      value={slideForm.image_url}
                      onChange={(e) => setSlideForm({ ...slideForm, image_url: e.target.value })}
                      placeholder="e.g. Unsplash URL"
                      className="w-full bg-white border border-gray-200 focus:border-luxury-gold focus:outline-none p-2.5 text-xs rounded-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1.5">Slide Header Title</label>
                    <input
                      type="text"
                      value={slideForm.title}
                      onChange={(e) => setSlideForm({ ...slideForm, title: e.target.value })}
                      placeholder="e.g. THE ART OF HAIR"
                      className="w-full bg-white border border-gray-200 focus:border-luxury-gold focus:outline-none p-2.5 text-xs rounded-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1.5">Slide Subtitle Caption</label>
                    <input
                      type="text"
                      value={slideForm.subtitle}
                      onChange={(e) => setSlideForm({ ...slideForm, subtitle: e.target.value })}
                      placeholder="e.g. Crafting bespoke haircuts"
                      className="w-full bg-white border border-gray-200 focus:border-luxury-gold focus:outline-none p-2.5 text-xs rounded-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1.5">Display Order Index</label>
                    <input
                      type="number"
                      value={slideForm.display_order}
                      onChange={(e) => setSlideForm({ ...slideForm, display_order: Number(e.target.value) })}
                      placeholder="e.g. 1"
                      className="w-full bg-white border border-gray-200 focus:border-luxury-gold focus:outline-none p-2.5 text-xs rounded-sm"
                    />
                  </div>
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  {slideForm.isEdit && (
                    <button
                      type="button"
                      onClick={() => setSlideForm({ id: 0, image_url: '', title: '', subtitle: '', display_order: 0, isEdit: false })}
                      className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold text-[10px] tracking-widest px-4 py-2.5 uppercase rounded-sm cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    className="bg-luxury-black hover:bg-luxury-gold hover:text-luxury-black text-white font-semibold text-[10px] tracking-widest px-6 py-2.5 uppercase rounded-sm flex items-center gap-1.5 transition-all duration-200 cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{slideForm.isEdit ? 'Save Slide' : 'Add Slide'}</span>
                  </button>
                </div>
              </form>

              {/* Slider photos list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {slides.map((slide, idx) => (
                  <div key={slide.id} className="border border-gray-100 rounded-sm overflow-hidden flex flex-col justify-between">
                    <img src={slide.image_url} alt={slide.title} className="h-44 w-full object-cover" />
                    <div className="p-4 bg-gray-50 space-y-3">
                      <div>
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-bold bg-luxury-gray text-white px-2 py-0.5 rounded-full uppercase tracking-widest">
                            Order Index: {slide.display_order}
                          </span>
                          {/* Reordering Controls */}
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => handleSlideReorder(slide.id, 'up')}
                              disabled={idx === 0}
                              className="text-xs bg-white border border-gray-200 px-1.5 py-0.5 hover:border-luxury-gold disabled:opacity-30 cursor-pointer"
                            >
                              &uarr;
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSlideReorder(slide.id, 'down')}
                              disabled={idx === slides.length - 1}
                              className="text-xs bg-white border border-gray-200 px-1.5 py-0.5 hover:border-luxury-gold disabled:opacity-30 cursor-pointer"
                            >
                              &darr;
                            </button>
                          </div>
                        </div>
                        <h4 className="font-serif-luxury text-sm font-bold text-luxury-black mt-2 truncate">{slide.title || 'Untitled'}</h4>
                        <p className="text-[11px] text-gray-500 truncate">{slide.subtitle || 'No subtitle'}</p>
                      </div>

                      <div className="flex justify-end gap-2 pt-2 border-t border-gray-200/60">
                        <button
                          type="button"
                          onClick={() => setSlideForm({ id: slide.id, image_url: slide.image_url, title: slide.title, subtitle: slide.subtitle, display_order: slide.display_order, isEdit: true })}
                          className="text-luxury-gold-dark hover:text-luxury-black font-semibold text-[10px] tracking-wider uppercase flex items-center gap-1 cursor-pointer"
                        >
                          <Edit className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSlide(slide.id)}
                          className="text-red-500 hover:text-red-700 font-semibold text-[10px] tracking-wider uppercase flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 3: Products */}
          {activeTab === 'products' && (
            <div className="space-y-10 animate-fade-in">
              {/* Form to create/edit products */}
              <form onSubmit={handleSaveProduct} className="bg-luxury-beige/30 p-6 rounded-sm border border-luxury-cream space-y-4">
                <h3 className="font-serif-luxury text-sm font-bold uppercase tracking-wider text-luxury-gold-dark">
                  {productForm.isEdit ? 'Edit Product Details' : 'Add New E-Store Product'}
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1.5">Product Name *</label>
                    <input
                      type="text"
                      required
                      value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                      placeholder="e.g. Kerastase Shampoo"
                      className="w-full bg-white border border-gray-200 focus:border-luxury-gold focus:outline-none p-2.5 text-xs rounded-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1.5">Category *</label>
                    <select
                      value={productForm.category}
                      onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                      className="w-full bg-white border border-gray-200 focus:border-luxury-gold focus:outline-none p-2.5 text-xs rounded-sm"
                    >
                      <option value="Haircare">Haircare</option>
                      <option value="Skincare">Skincare</option>
                      <option value="Bodycare">Bodycare</option>
                      <option value="Cosmetics">Cosmetics</option>
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1.5">Description</label>
                    <textarea
                      value={productForm.description}
                      onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                      placeholder="Write descriptive specifications..."
                      rows={2}
                      className="w-full bg-white border border-gray-200 focus:border-luxury-gold focus:outline-none p-2.5 text-xs rounded-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1.5">Price ($) *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={productForm.price || ''}
                      onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                      placeholder="e.g. 45.00"
                      className="w-full bg-white border border-gray-200 focus:border-luxury-gold focus:outline-none p-2.5 text-xs rounded-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1.5">Inventory Stock *</label>
                    <input
                      type="number"
                      required
                      value={productForm.inventory}
                      onChange={(e) => setProductForm({ ...productForm, inventory: Number(e.target.value) })}
                      placeholder="e.g. 10"
                      className="w-full bg-white border border-gray-200 focus:border-luxury-gold focus:outline-none p-2.5 text-xs rounded-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1.5">Image Link URL</label>
                    <input
                      type="text"
                      value={productForm.image_url}
                      onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })}
                      placeholder="Unsplash thumbnail url"
                      className="w-full bg-white border border-gray-200 focus:border-luxury-gold focus:outline-none p-2.5 text-xs rounded-sm"
                    />
                  </div>
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  {productForm.isEdit && (
                    <button
                      type="button"
                      onClick={() => setProductForm({ id: 0, name: '', description: '', price: 0, image_url: '', inventory: 0, category: 'Haircare', isEdit: false })}
                      className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold text-[10px] tracking-widest px-4 py-2.5 uppercase rounded-sm cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    className="bg-luxury-black hover:bg-luxury-gold hover:text-luxury-black text-white font-semibold text-[10px] tracking-widest px-6 py-2.5 uppercase rounded-sm flex items-center gap-1.5 transition-all duration-200 cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{productForm.isEdit ? 'Update Details' : 'Publish Product'}</span>
                  </button>
                </div>
              </form>

              {/* Products Table list */}
              <div className="overflow-x-auto border border-gray-100 rounded-sm">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-luxury-beige border-b border-gray-100 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    <tr>
                      <th className="p-4">Thumbnail</th>
                      <th className="p-4">Details</th>
                      <th className="p-4">Price</th>
                      <th className="p-4">Stock</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {products.map((p) => (
                      <tr key={p.id} className="hover:bg-gray-50/50">
                        <td className="p-4">
                          <img src={p.image_url} alt={p.name} className="w-12 h-12 object-cover border border-gray-100 rounded-sm" />
                        </td>
                        <td className="p-4 space-y-1">
                          <p className="font-semibold text-luxury-black">{p.name}</p>
                          <p className="text-[10px] text-gray-400 uppercase tracking-widest">{p.category}</p>
                        </td>
                        <td className="p-4 font-semibold text-luxury-black">${p.price.toFixed(2)}</td>
                        <td className="p-4">
                          <span className={`font-bold ${p.inventory === 0 ? 'text-red-500' : p.inventory < 5 ? 'text-amber-500' : 'text-gray-600'}`}>
                            {p.inventory} items
                          </span>
                        </td>
                        <td className="p-4 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => setProductForm({ id: p.id, name: p.name, description: p.description, price: p.price, image_url: p.image_url, inventory: p.inventory, category: p.category, isEdit: true })}
                            className="text-luxury-gold hover:text-luxury-black font-semibold uppercase text-[10px] tracking-wider cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p.id)}
                            className="text-red-400 hover:text-red-600 font-semibold uppercase text-[10px] tracking-wider cursor-pointer"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab 4: Content Management */}
          {activeTab === 'content' && (
            <form onSubmit={handleSaveContent} className="space-y-8 animate-fade-in">
              <div className="space-y-6">
                <h3 className="font-serif-luxury text-lg font-bold text-luxury-black uppercase tracking-wider border-b border-gray-50 pb-2">
                  Landing Copywriting
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Home Hero Title</label>
                    <input
                      type="text"
                      value={content.home_hero_title || ''}
                      onChange={(e) => setContent({ ...content, home_hero_title: e.target.value })}
                      className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Home Hero Subtitle</label>
                    <input
                      type="text"
                      value={content.home_hero_subtitle || ''}
                      onChange={(e) => setContent({ ...content, home_hero_subtitle: e.target.value })}
                      className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">About Teaser Title</label>
                    <input
                      type="text"
                      value={content.about_title || ''}
                      onChange={(e) => setContent({ ...content, about_title: e.target.value })}
                      className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">About Teaser Image URL</label>
                    <input
                      type="text"
                      value={content.about_image_url || ''}
                      onChange={(e) => setContent({ ...content, about_image_url: e.target.value })}
                      className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">About Teaser description</label>
                    <textarea
                      value={content.about_text || ''}
                      onChange={(e) => setContent({ ...content, about_text: e.target.value })}
                      rows={4}
                      className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-6 pt-6 border-t border-gray-100">
                <h3 className="font-serif-luxury text-lg font-bold text-luxury-black uppercase tracking-wider border-b border-gray-50 pb-2">
                  Contact Coordinates
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Salon Physical Address</label>
                    <input
                      type="text"
                      value={content.contact_address || ''}
                      onChange={(e) => setContent({ ...content, contact_address: e.target.value })}
                      className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Concierge Phone Line</label>
                    <input
                      type="text"
                      value={content.contact_phone || ''}
                      onChange={(e) => setContent({ ...content, contact_phone: e.target.value })}
                      className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Email Inbox</label>
                    <input
                      type="text"
                      value={content.contact_email || ''}
                      onChange={(e) => setContent({ ...content, contact_email: e.target.value })}
                      className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Working Hours (Multiline)</label>
                    <textarea
                      value={content.contact_hours || ''}
                      onChange={(e) => setContent({ ...content, contact_hours: e.target.value })}
                      rows={3}
                      className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-6 pt-6 border-t border-gray-100">
                <h3 className="font-serif-luxury text-lg font-bold text-luxury-black uppercase tracking-wider border-b border-gray-50 pb-2">
                  Treatment Menu Services
                </h3>
                
                <div className="space-y-6 divide-y divide-gray-100">
                  {services.map((service, idx) => (
                    <div key={service.id} className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-4 first:pt-0">
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Service Name</label>
                        <input
                          type="text"
                          value={service.name}
                          onChange={(e) => handleServiceChange(idx, 'name', e.target.value)}
                          className="w-full bg-luxury-beige border border-gray-200 p-2 text-xs rounded-sm focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Category</label>
                        <input
                          type="text"
                          value={service.category}
                          onChange={(e) => handleServiceChange(idx, 'category', e.target.value)}
                          className="w-full bg-luxury-beige border border-gray-200 p-2 text-xs rounded-sm focus:outline-none"
                        />
                      </div>
                      <div className="flex gap-2">
                        <div className="w-1/2">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Price ($)</label>
                          <input
                            type="number"
                            value={service.price}
                            onChange={(e) => handleServiceChange(idx, 'price', Number(e.target.value))}
                            className="w-full bg-luxury-beige border border-gray-200 p-2 text-xs rounded-sm focus:outline-none"
                          />
                        </div>
                        <div className="w-1/2">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Duration</label>
                          <input
                            type="text"
                            value={service.duration}
                            onChange={(e) => handleServiceChange(idx, 'duration', e.target.value)}
                            className="w-full bg-luxury-beige border border-gray-200 p-2 text-xs rounded-sm focus:outline-none"
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-4">
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Description</label>
                        <input
                          type="text"
                          value={service.description}
                          onChange={(e) => handleServiceChange(idx, 'description', e.target.value)}
                          className="w-full bg-luxury-beige border border-gray-200 p-2 text-xs rounded-sm focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end">
                <button
                  type="submit"
                  className="bg-luxury-black hover:bg-luxury-gold hover:text-luxury-black text-white font-semibold text-xs tracking-widest px-8 py-4 uppercase transition-all duration-300 rounded-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="h-4 w-4 text-luxury-gold" />
                  <span>Save Copy & Coordinates</span>
                </button>
              </div>
            </form>
          )}

          {/* Tab 5: Order Management */}
          {activeTab === 'orders' && (
            <div className="space-y-8 animate-fade-in">
              <div className="overflow-x-auto border border-gray-100 rounded-sm">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-luxury-beige border-b border-gray-100 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    <tr>
                      <th className="p-4">Order ID</th>
                      <th className="p-4">Customer Details</th>
                      <th className="p-4">Items Summary</th>
                      <th className="p-4">Billing</th>
                      <th className="p-4">Change Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {orders.map((o) => (
                      <tr key={o.id} className="hover:bg-gray-50/50 align-top">
                        <td className="p-4 font-semibold text-luxury-black">
                          #MB-{1000 + o.id}
                        </td>
                        <td className="p-4 space-y-1">
                          <p className="font-semibold text-luxury-black">{o.customer_name}</p>
                          <p className="text-[10px] text-gray-400 truncate max-w-[160px]">{o.customer_email}</p>
                          <p className="text-[10px] text-gray-500 mt-1 max-w-[180px] leading-relaxed">{o.shipping_address}</p>
                        </td>
                        <td className="p-4 text-xs font-sans-luxury">
                          <div className="space-y-1">
                            {o.items.map(item => (
                              <p key={item.id} className="text-gray-600">
                                {item.product_name} <span className="font-bold text-[10px]">&times; {item.quantity}</span>
                              </p>
                            ))}
                          </div>
                        </td>
                        <td className="p-4 font-bold text-luxury-black">
                          ${o.total.toFixed(2)}
                        </td>
                        <td className="p-4">
                          <select
                            value={o.status}
                            onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                            className={`border focus:outline-none p-2 text-xs font-bold rounded-sm cursor-pointer ${
                              o.status === 'Completed' ? 'bg-green-50 text-green-700 border-green-200' :
                              o.status === 'Cancelled' ? 'bg-red-50 text-red-700 border-red-200' :
                              o.status === 'Processing' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                              'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;

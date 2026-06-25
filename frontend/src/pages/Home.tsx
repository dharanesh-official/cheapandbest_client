import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import HomeSlider from '../components/HomeSlider';
import { API_URL } from '../context/AuthContext';
import { Sparkles, Calendar, Award, Star, ShoppingBag, Eye } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface Service {
  id: number;
  name: string;
  category: string;
  price: number;
  duration: string;
  description: string;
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

const Home: React.FC = () => {
  const [content, setContent] = useState<any>({});
  const [services, setServices] = useState<Service[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        // Fetch content settings
        const contentRes = await fetch(`${API_URL}/content`);
        if (contentRes.ok) {
          const contentData = await contentRes.json();
          setContent(contentData);
          
          if (contentData.services_list) {
            try {
              setServices(JSON.parse(contentData.services_list).slice(0, 3));
            } catch (e) {
              console.error('Failed to parse services_list json:', e);
            }
          }
        }

        // Fetch products and take last 4 as featured
        const productsRes = await fetch(`${API_URL}/products`);
        if (productsRes.ok) {
          const productsData = await productsRes.json();
          setFeaturedProducts(productsData.slice(0, 4));
        }
      } catch (err) {
        console.error('Failed to fetch home page dynamic content:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  return (
    <div className="space-y-24 pb-20">
      {/* Hero Carousel */}
      <HomeSlider />

      {/* Welcome / About Teaser Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center space-x-2 text-luxury-gold">
              <Sparkles className="h-4 w-4" />
              <span className="text-xs uppercase tracking-[0.3em] font-semibold">Elite Salon & Spa</span>
            </div>
            <h2 className="font-serif-luxury text-3xl sm:text-4xl lg:text-5xl text-luxury-black font-light leading-tight">
              {content.about_title || 'About Maison de Beauté'}
            </h2>
            <p className="text-gray-600 leading-relaxed font-sans-luxury text-sm sm:text-base">
              {content.about_text || 'Experience bespoke styling and spa services in an atmosphere of refined elegance. Our team of stylists and beauty therapists are dedicated to delivering world-class treatments.'}
            </p>
            <div className="pt-4">
              <Link
                to="/about"
                className="inline-block border-b-2 border-luxury-gold text-luxury-black font-semibold text-xs tracking-[0.2em] pb-1 hover:text-luxury-gold-dark hover:border-luxury-gold-dark transition-colors duration-300 uppercase"
              >
                Learn More About Us
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-4 border border-luxury-gold -z-10 translate-x-2 translate-y-2 rounded-sm" />
            <img
              src={content.about_image_url || 'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=800&q=80'}
              alt="Salon Interior"
              className="w-full h-[400px] object-cover shadow-lg rounded-sm"
            />
          </div>
        </div>
      </section>

      {/* Featured Services Grid */}
      <section className="bg-luxury-black text-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center space-y-4 max-w-2xl mx-auto">
            <p className="text-luxury-gold text-xs uppercase tracking-[0.35em] font-semibold">Signature Treatments</p>
            <h2 className="font-serif-luxury text-3xl sm:text-4xl text-white font-light uppercase tracking-wider">
              Experience the Luxury
            </h2>
            <div className="h-[1px] w-20 bg-luxury-gold mx-auto mt-4" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {services.length > 0 ? (
              services.map((service) => (
                <div
                  key={service.id}
                  className="bg-luxury-charcoal border border-luxury-gray hover:border-luxury-gold p-8 transition-all duration-300 rounded-sm space-y-6 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <span className="text-[10px] uppercase tracking-widest text-luxury-gold font-semibold bg-luxury-gray px-3 py-1 rounded-full">
                      {service.category}
                    </span>
                    <h3 className="font-serif-luxury text-xl text-white font-medium">{service.name}</h3>
                    <p className="text-gray-400 text-xs sm:text-sm leading-relaxed">{service.description}</p>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t border-luxury-gray">
                    <span className="text-gray-400 text-xs">{service.duration}</span>
                    <span className="text-luxury-gold font-semibold text-lg">${service.price}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-3 text-center py-10 text-gray-500">No services loaded.</div>
            )}
          </div>

          <div className="text-center pt-6">
            <Link
              to="/services"
              className="inline-block bg-luxury-gold hover:bg-luxury-gold-dark text-luxury-black font-semibold text-xs tracking-[0.25em] px-10 py-4 transition-all duration-300 uppercase rounded-sm"
            >
              View Full Menu
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products E-commerce Teaser */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <p className="text-luxury-gold text-xs uppercase tracking-[0.35em] font-semibold">Premium Care</p>
          <h2 className="font-serif-luxury text-3xl sm:text-4xl text-luxury-black font-light uppercase tracking-wider">
            Our Hair & Skin Products
          </h2>
          <div className="h-[1px] w-20 bg-luxury-gold mx-auto mt-4" />
          <p className="text-gray-500 text-xs sm:text-sm">Take the professional salon experience home with you. We stock only premium organic formulations.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {featuredProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white border border-gray-100 hover:shadow-lg transition-all duration-300 rounded-sm overflow-hidden flex flex-col group"
            >
              <div className="relative overflow-hidden h-64 bg-gray-50">
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-3">
                  <Link
                    to={`/products/${product.id}`}
                    className="bg-white text-luxury-black p-2.5 rounded-full hover:bg-luxury-gold hover:text-luxury-black transition-colors duration-200"
                  >
                    <Eye className="h-5 w-5" />
                  </Link>
                  {product.inventory > 0 ? (
                    <button
                      onClick={() => addToCart(product, 1)}
                      className="bg-white text-luxury-black p-2.5 rounded-full hover:bg-luxury-gold hover:text-luxury-black transition-colors duration-200 cursor-pointer"
                    >
                      <ShoppingBag className="h-5 w-5" />
                    </button>
                  ) : null}
                </div>
              </div>

              <div className="p-6 space-y-2 flex-grow flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase text-luxury-gold-dark tracking-widest font-semibold block mb-1">
                    {product.category}
                  </span>
                  <h3 className="font-serif-luxury text-sm sm:text-base font-semibold text-luxury-black hover:text-luxury-gold truncate">
                    <Link to={`/products/${product.id}`}>{product.name}</Link>
                  </h3>
                  <p className="text-xs text-gray-500 line-clamp-2 mt-1 leading-relaxed">
                    {product.description}
                  </p>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-gray-100 mt-4">
                  <span className="text-luxury-black font-semibold text-lg">${product.price.toFixed(2)}</span>
                  {product.inventory === 0 ? (
                    <span className="text-red-500 text-[10px] font-bold tracking-wider uppercase">Out of Stock</span>
                  ) : (
                    <span className="text-gray-400 text-xs">{product.inventory} in stock</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link
            to="/products"
            className="inline-block border border-luxury-gold text-luxury-gold hover:bg-luxury-gold hover:text-luxury-black px-10 py-4 text-xs font-semibold tracking-widest transition-all duration-300 uppercase rounded-sm font-sans-luxury"
          >
            Browse Store Catalog
          </Link>
        </div>
      </section>

      {/* Brand Values / Why Choose Us */}
      <section className="bg-luxury-beige py-20 border-t border-b border-luxury-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center space-y-4">
              <div className="bg-luxury-cream h-16 w-16 flex items-center justify-center rounded-full mx-auto text-luxury-gold">
                <Award className="h-8 w-8" />
              </div>
              <h3 className="font-serif-luxury text-xl font-medium text-luxury-black">Certified Stylists</h3>
              <p className="text-gray-500 text-xs sm:text-sm leading-relaxed max-w-xs mx-auto">
                Our staff are trained by international masters to deliver styling that complements your personal traits.
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="bg-luxury-cream h-16 w-16 flex items-center justify-center rounded-full mx-auto text-luxury-gold">
                <Calendar className="h-8 w-8" />
              </div>
              <h3 className="font-serif-luxury text-xl font-medium text-luxury-black">Premium Ingredients</h3>
              <p className="text-gray-500 text-xs sm:text-sm leading-relaxed max-w-xs mx-auto">
                We only use natural, chemical-free organic compounds that treat and pamper hair, scalp, and skin.
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="bg-luxury-cream h-16 w-16 flex items-center justify-center rounded-full mx-auto text-luxury-gold">
                <Star className="h-8 w-8" />
              </div>
              <h3 className="font-serif-luxury text-xl font-medium text-luxury-black">Luxury Ambience</h3>
              <p className="text-gray-500 text-xs sm:text-sm leading-relaxed max-w-xs mx-auto">
                Our lounge areas, music selection, and refreshments are curated to provide absolute serenity and relaxation.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

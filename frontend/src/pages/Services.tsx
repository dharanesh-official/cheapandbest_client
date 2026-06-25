import React, { useState, useEffect } from 'react';
import { API_URL } from '../context/AuthContext';
import { Calendar, Phone, ShieldCheck, Clock, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Service {
  id: number;
  name: string;
  category: string;
  price: number;
  duration: string;
  description: string;
}

const Services: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await fetch(`${API_URL}/content`);
        if (res.ok) {
          const data = await res.json();
          if (data.services_list) {
            try {
              setServices(JSON.parse(data.services_list));
            } catch (e) {
              console.error('Failed to parse services json:', e);
            }
          }
        }
      } catch (err) {
        console.error('Failed to load services:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  const categories = ['All', ...Array.from(new Set(services.map(s => s.category)))];

  const filteredServices = selectedCategory === 'All'
    ? services
    : services.filter(s => s.category === selectedCategory);

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-luxury-beige flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-luxury-gold"></div>
      </div>
    );
  }

  return (
    <div className="pb-24 space-y-20">
      {/* Page Header */}
      <section className="relative bg-luxury-black py-20 text-center text-white">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center opacity-25" />
        <div className="relative max-w-4xl mx-auto px-4 space-y-4">
          <p className="text-luxury-gold text-xs tracking-[0.4em] uppercase font-semibold">Treatments & Styling</p>
          <h1 className="font-serif-luxury text-4xl sm:text-5xl md:text-6xl tracking-wide uppercase font-light">
            Salon Services
          </h1>
          <div className="h-[1px] w-24 bg-luxury-gold mx-auto" />
        </div>
      </section>

      {/* Filter Tabs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="flex flex-wrap justify-center gap-4">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-6 py-2.5 rounded-sm text-xs font-semibold tracking-widest uppercase transition-all duration-300 font-sans-luxury cursor-pointer ${
                selectedCategory === category
                  ? 'bg-luxury-black text-luxury-gold border border-luxury-black'
                  : 'bg-white text-gray-500 border border-gray-200 hover:border-luxury-gold hover:text-luxury-black'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Services List Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredServices.length > 0 ? (
            filteredServices.map((service) => (
              <div
                key={service.id}
                className="bg-white border border-gray-100 p-8 rounded-sm hover:shadow-md transition-shadow duration-300 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] uppercase text-luxury-gold-dark tracking-widest font-semibold bg-luxury-beige px-2.5 py-1 rounded-full">
                      {service.category}
                    </span>
                    <span className="text-luxury-black font-semibold font-sans-luxury text-xl">${service.price}</span>
                  </div>
                  <h3 className="font-serif-luxury text-lg font-bold text-luxury-black">{service.name}</h3>
                  <p className="text-xs sm:text-sm text-gray-500 leading-relaxed font-sans-luxury">
                    {service.description}
                  </p>
                </div>

                <div className="flex items-center space-x-2 text-xs text-gray-400 mt-6 pt-4 border-t border-gray-50">
                  <Clock className="h-4 w-4 text-luxury-gold" />
                  <span>Duration: {service.duration}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-2 text-center py-12 text-gray-400 font-sans-luxury">
              No services match the selected category.
            </div>
          )}
        </div>
      </section>

      {/* Appointment CTA */}
      <section className="bg-luxury-black text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-8">
          <div className="inline-flex items-center space-x-2 text-luxury-gold">
            <Sparkles className="h-5 w-5 animate-pulse" />
            <span className="text-xs uppercase tracking-[0.3em] font-semibold">Reserve Your Session</span>
          </div>
          <h2 className="font-serif-luxury text-3xl sm:text-4xl font-light">READY FOR A TRANSFORMATION?</h2>
          <p className="text-gray-400 max-w-xl mx-auto text-sm sm:text-base leading-relaxed font-sans-luxury">
            Book your session online or call our concierge. We recommend reserving 24-48 hours in advance to guarantee your preferred master stylist.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-6 pt-4">
            <Link
              to="/contact"
              className="w-full sm:w-auto bg-luxury-gold hover:bg-luxury-gold-dark text-luxury-black font-semibold text-xs tracking-widest px-8 py-4 uppercase transition-colors duration-300 rounded-sm flex items-center justify-center space-x-2"
            >
              <Calendar className="h-4 w-4" />
              <span>Book Appointment</span>
            </Link>
            <a
              href="tel:+15551234567"
              className="w-full sm:w-auto border border-white hover:bg-white/10 text-white font-semibold text-xs tracking-widest px-8 py-4 uppercase transition-all duration-300 rounded-sm flex items-center justify-center space-x-2"
            >
              <Phone className="h-4 w-4 text-luxury-gold" />
              <span>Call +1 (555) 123-4567</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Services;

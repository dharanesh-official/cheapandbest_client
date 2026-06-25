import React, { useState, useEffect } from 'react';
import { API_URL } from '../context/AuthContext';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle } from 'lucide-react';

const Contact: React.FC = () => {
  const [content, setContent] = useState<any>({});
  const [loading, setLoading] = useState(true);
  
  // Form states
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service: 'Signature Haircut & Style',
    date: '',
    time: '',
    message: ''
  });
  const [formSubmitted, setFormSubmitted] = useState(false);

  useEffect(() => {
    const fetchContactData = async () => {
      try {
        const res = await fetch(`${API_URL}/content`);
        if (res.ok) {
          const data = await res.json();
          setContent(data);
        }
      } catch (err) {
        console.error('Failed to load contact info:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchContactData();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate API booking submission
    setTimeout(() => {
      setFormSubmitted(true);
    }, 500);
  };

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
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center opacity-25" />
        <div className="relative max-w-4xl mx-auto px-4 space-y-4">
          <p className="text-luxury-gold text-xs tracking-[0.4em] uppercase font-semibold">Get In Touch</p>
          <h1 className="font-serif-luxury text-4xl sm:text-5xl md:text-6xl tracking-wide uppercase font-light">
            Contact Us
          </h1>
          <div className="h-[1px] w-24 bg-luxury-gold mx-auto" />
        </div>
      </section>

      {/* Main Grid: Details & Form */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Contact Information (5 columns) */}
          <div className="lg:col-span-5 space-y-12 bg-white p-10 border border-gray-100 rounded-sm">
            <div className="space-y-4">
              <h2 className="font-serif-luxury text-2xl text-luxury-black font-light uppercase tracking-wider">
                Maison Concierge
              </h2>
              <p className="text-gray-500 text-xs sm:text-sm leading-relaxed">
                Connect with our team to inquire about bookings, private parties, customized skincare regimes, or boutique e-commerce shipments.
              </p>
            </div>

            <div className="space-y-8">
              {/* Address */}
              <div className="flex items-start">
                <MapPin className="h-6 w-6 text-luxury-gold shrink-0 mr-4 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-xs tracking-wider uppercase text-luxury-gold-dark font-sans-luxury">Address</p>
                  <p className="text-gray-600 text-sm leading-relaxed">{content.contact_address || '123 Elegance Boulevard, New York, NY 10001'}</p>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start">
                <Phone className="h-6 w-6 text-luxury-gold shrink-0 mr-4 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-xs tracking-wider uppercase text-luxury-gold-dark font-sans-luxury">Concierge Call</p>
                  <p className="text-gray-600 text-sm">{content.contact_phone || '+1 (555) 123-4567'}</p>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start">
                <Mail className="h-6 w-6 text-luxury-gold shrink-0 mr-4 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-xs tracking-wider uppercase text-luxury-gold-dark font-sans-luxury">Email Details</p>
                  <p className="text-gray-600 text-sm truncate">{content.contact_email || 'appointments@maisondebeaute.com'}</p>
                </div>
              </div>

              {/* Working Hours */}
              <div className="flex items-start">
                <Clock className="h-6 w-6 text-luxury-gold shrink-0 mr-4 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-xs tracking-wider uppercase text-luxury-gold-dark font-sans-luxury">Opening Hours</p>
                  <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{content.contact_hours || 'Monday - Saturday: 9:00 AM - 8:00 PM\nSunday: 10:00 AM - 6:00 PM'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact / Appointment Booking Form (7 columns) */}
          <div className="lg:col-span-7 bg-white p-10 border border-gray-100 rounded-sm">
            {formSubmitted ? (
              <div className="h-full flex flex-col justify-center items-center text-center space-y-4 py-16 animate-fade-in">
                <CheckCircle className="h-16 w-16 text-green-500" />
                <h3 className="font-serif-luxury text-2xl text-luxury-black font-semibold uppercase">Booking Requested</h3>
                <p className="text-gray-500 max-w-md text-sm leading-relaxed">
                  Thank you, {formData.name}. Your appointment inquiry has been received. Our concierge will call or email you shortly to confirm availability.
                </p>
                <button
                  onClick={() => setFormSubmitted(false)}
                  className="mt-6 border border-luxury-gold text-luxury-gold hover:bg-luxury-gold hover:text-luxury-black px-6 py-2.5 text-xs font-semibold tracking-widest transition-all duration-300 uppercase rounded-sm"
                >
                  Send Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <h2 className="font-serif-luxury text-2xl text-luxury-black font-light uppercase tracking-wider mb-6">
                  Online Reservation Inquiry
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 font-sans-luxury">Your Name *</label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. John Doe"
                      className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm transition-colors duration-200"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 font-sans-luxury">Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="e.g. john@example.com"
                      className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm transition-colors duration-200"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 font-sans-luxury">Phone Number *</label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="e.g. +1 (555) 123-4567"
                      className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm transition-colors duration-200"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 font-sans-luxury">Preferred Service</label>
                    <select
                      name="service"
                      value={formData.service}
                      onChange={handleChange}
                      className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm transition-colors duration-200"
                    >
                      <option>Signature Haircut & Style</option>
                      <option>Balayage & Color Melting</option>
                      <option>Keratin Smooth Treatment</option>
                      <option>Caviar Hydra-Facial</option>
                      <option>Aromatherapy Massage</option>
                      <option>Other Inquiries</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 font-sans-luxury">Preferred Date</label>
                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleChange}
                      className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm transition-colors duration-200"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 font-sans-luxury">Preferred Time</label>
                    <input
                      type="time"
                      name="time"
                      value={formData.time}
                      onChange={handleChange}
                      className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm transition-colors duration-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 font-sans-luxury">Special Notes / Message</label>
                  <textarea
                    name="message"
                    rows={4}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell us if you have any allergies or specific stylist requests..."
                    className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm transition-colors duration-200"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-luxury-black hover:bg-luxury-gold hover:text-luxury-black text-white font-semibold text-xs tracking-widest py-4 uppercase transition-all duration-300 rounded-sm flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>Request Booking</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;

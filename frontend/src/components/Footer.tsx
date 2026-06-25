import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-luxury-black text-gray-300 border-t border-luxury-gray pt-16 pb-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand Info */}
          <div className="space-y-4">
            <Link to="/" className="inline-block">
              <span className="font-serif-luxury text-2xl tracking-widest text-luxury-gold">
                MAISON
              </span>
              <span className="block text-[10px] tracking-[0.4em] text-gray-400 font-sans-luxury uppercase">
                de beauté
              </span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed font-sans-luxury">
              A premium styling sanctuary designed to elevate your personal beauty. Experience world-class hair, beauty, and spa services in absolute comfort.
            </p>
            <div className="flex space-x-4 pt-2">
              <a href="#" className="text-gray-400 hover:text-luxury-gold transition-colors duration-300" aria-label="Instagram">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
              </a>
              <a href="#" className="text-gray-400 hover:text-luxury-gold transition-colors duration-300" aria-label="Facebook">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-serif-luxury tracking-wider text-sm font-semibold mb-6 uppercase">
              Navigation
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/" className="hover:text-luxury-gold transition-colors duration-250">Home</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-luxury-gold transition-colors duration-250">About Us</Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-luxury-gold transition-colors duration-250">Salon Services</Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-luxury-gold transition-colors duration-250">E-Commerce Products</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-luxury-gold transition-colors duration-250">Contact Us</Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="text-white font-serif-luxury tracking-wider text-sm font-semibold mb-6 uppercase">
              Salon Contact
            </h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-start">
                <MapPin className="h-5 w-5 mr-3 text-luxury-gold shrink-0" />
                <span>123 Elegance Boulevard, New York, NY 10001</span>
              </li>
              <li className="flex items-center">
                <Phone className="h-5 w-5 mr-3 text-luxury-gold shrink-0" />
                <span>+1 (555) 123-4567</span>
              </li>
              <li className="flex items-center">
                <Mail className="h-5 w-5 mr-3 text-luxury-gold shrink-0" />
                <span>appointments@maisondebeaute.com</span>
              </li>
            </ul>
          </div>

          {/* Opening Hours */}
          <div>
            <h3 className="text-white font-serif-luxury tracking-wider text-sm font-semibold mb-6 uppercase">
              Working Hours
            </h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-start">
                <Clock className="h-5 w-5 mr-3 text-luxury-gold shrink-0" />
                <div>
                  <p className="text-white font-semibold">Mon - Sat</p>
                  <p className="text-xs mt-1">9:00 AM - 8:00 PM</p>
                </div>
              </li>
              <li className="flex items-start">
                <Clock className="h-5 w-5 mr-3 text-luxury-gold shrink-0" />
                <div>
                  <p className="text-white font-semibold">Sunday</p>
                  <p className="text-xs mt-1">10:00 AM - 6:00 PM</p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-luxury-gray mt-12 pt-8 text-center text-xs text-gray-500 font-sans-luxury">
          <p>&copy; {new Date().getFullYear()} MAISON DE BEAUTÉ. All Rights Reserved. Designed for elegance and luxury.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

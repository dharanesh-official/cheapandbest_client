import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingBag, User as UserIcon, Menu, X, ChevronDown, LogOut, ShieldAlert, History } from 'lucide-react';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    logout();
    setProfileDropdownOpen(false);
    navigate('/');
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About Us', path: '/about' },
    { name: 'Services', path: '/services' },
    { name: 'Products', path: '/products' },
    { name: 'Contact Us', path: '/contact' }
  ];

  return (
    <nav className="bg-luxury-black text-white sticky top-0 z-50 border-b border-luxury-gray shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          {/* Logo Brand */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="flex flex-col items-center">
              <span className="font-serif-luxury text-2xl tracking-widest text-luxury-gold hover:text-white transition-colors duration-300">
                MAISON
              </span>
              <span className="text-[10px] tracking-[0.4em] text-gray-400 font-sans-luxury uppercase">
                de beauté
              </span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`font-sans-luxury text-sm font-medium tracking-wider hover:text-luxury-gold transition-colors duration-300 ${
                  isActive(link.path) ? 'text-luxury-gold border-b-2 border-luxury-gold pb-1' : 'text-gray-300'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Icon Actions */}
          <div className="hidden md:flex items-center space-x-6">
            {/* Cart Icon */}
            <Link to="/cart" className="relative p-2 text-gray-300 hover:text-luxury-gold transition-colors duration-300">
              <ShoppingBag className="h-6 w-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-luxury-gold text-luxury-black text-[10px] font-bold rounded-full h-5 w-5 flex items-center justify-center border-2 border-luxury-black">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Profile Dropdown / Login */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center space-x-2 text-gray-300 hover:text-luxury-gold focus:outline-none transition-colors duration-300 cursor-pointer"
                >
                  <UserIcon className="h-6 w-6" />
                  <span className="text-sm font-medium">{user.name.split(' ')[0]}</span>
                  <ChevronDown className="h-4 w-4" />
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-3 w-56 bg-luxury-charcoal border border-luxury-gray rounded-md shadow-lg py-2 z-50">
                    <div className="px-4 py-3 border-b border-luxury-gray">
                      <p className="text-xs text-gray-400">Signed in as</p>
                      <p className="text-sm font-medium text-white truncate">{user.email}</p>
                    </div>

                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center px-4 py-2 text-sm text-luxury-gold hover:bg-luxury-gray transition-colors duration-150"
                      >
                        <ShieldAlert className="h-4 w-4 mr-2" />
                        Admin Dashboard
                      </Link>
                    )}

                    <Link
                      to="/profile"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-luxury-gray transition-colors duration-150"
                    >
                      <UserIcon className="h-4 w-4 mr-2" />
                      My Profile
                    </Link>

                    <Link
                      to="/orders"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-luxury-gray transition-colors duration-150"
                    >
                      <History className="h-4 w-4 mr-2" />
                      Order History
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center px-4 py-2 text-sm text-red-400 hover:bg-luxury-gray transition-colors duration-150 text-left"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-transparent border border-luxury-gold text-luxury-gold hover:bg-luxury-gold hover:text-luxury-black px-5 py-2 rounded-sm text-xs font-semibold tracking-widest transition-all duration-300 font-sans-luxury"
              >
                LOGIN
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center space-x-4">
            <Link to="/cart" className="relative p-2 text-gray-300 hover:text-luxury-gold transition-colors duration-300">
              <ShoppingBag className="h-6 w-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-luxury-gold text-luxury-black text-[10px] font-bold rounded-full h-5 w-5 flex items-center justify-center border-2 border-luxury-black">
                  {cartCount}
                </span>
              )}
            </Link>
            
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-gray-300 hover:text-luxury-gold focus:outline-none"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-luxury-charcoal border-b border-luxury-gray px-2 pt-2 pb-4 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2.5 rounded-sm text-base font-medium font-sans-luxury tracking-wide ${
                isActive(link.path) ? 'text-luxury-gold bg-luxury-gray' : 'text-gray-300 hover:text-white hover:bg-luxury-gray'
              }`}
            >
              {link.name}
            </Link>
          ))}
          
          <div className="border-t border-luxury-gray my-3 pt-3">
            {user ? (
              <>
                <div className="px-3 py-2">
                  <p className="text-xs text-gray-400">Logged in as</p>
                  <p className="text-sm font-semibold text-white truncate">{user.email}</p>
                </div>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 text-luxury-gold font-medium"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 text-gray-300"
                >
                  My Profile
                </Link>
                <Link
                  to="/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 text-gray-300"
                >
                  Order History
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left block px-3 py-2 text-red-400"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center mx-3 my-2 bg-luxury-gold text-luxury-black font-semibold py-2.5 rounded-sm text-sm tracking-wider font-sans-luxury"
              >
                LOGIN / REGISTER
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;

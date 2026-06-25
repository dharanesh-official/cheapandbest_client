import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, UserPlus, Mail, Lock, User as UserIcon } from 'lucide-react';

const AuthPage: React.FC = () => {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '';

  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // If already authenticated, redirect immediately
  useEffect(() => {
    if (user) {
      navigate(`/${redirectTarget}`, { replace: true });
    }
  }, [user, redirectTarget, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        const res = await login(email, password);
        if (res.success) {
          navigate(`/${redirectTarget}`, { replace: true });
        } else {
          setError(res.error || 'Invalid credentials.');
        }
      } else {
        if (!name) {
          setError('Name is required for registration.');
          setLoading(false);
          return;
        }
        const res = await register(name, email, password);
        if (res.success) {
          navigate(`/${redirectTarget}`, { replace: true });
        } else {
          setError(res.error || 'Failed to register.');
        }
      }
    } catch (err) {
      console.error('Authentication form submit error:', err);
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-luxury-beige">
      <div className="max-w-md w-full bg-white border border-gray-100 p-8 sm:p-10 rounded-sm shadow-md space-y-8">
        {/* Toggle tab headers */}
        <div className="flex border-b border-gray-100 pb-2">
          <button
            onClick={() => { setIsLogin(true); setError(null); }}
            className={`w-1/2 text-center pb-2 text-sm font-bold tracking-widest uppercase transition-colors duration-250 cursor-pointer ${
              isLogin ? 'text-luxury-black border-b-2 border-luxury-gold' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            Log In
          </button>
          <button
            onClick={() => { setIsLogin(false); setError(null); }}
            className={`w-1/2 text-center pb-2 text-sm font-bold tracking-widest uppercase transition-colors duration-250 cursor-pointer ${
              !isLogin ? 'text-luxury-black border-b-2 border-luxury-gold' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            Register
          </button>
        </div>

        {/* Title Teaser */}
        <div className="text-center">
          <span className="font-serif-luxury text-xl tracking-widest text-luxury-gold block">
            MAISON DE BEAUTÉ
          </span>
          <p className="text-xs text-gray-400 mt-2 uppercase font-sans-luxury tracking-widest">
            {isLogin ? 'Access your luxury salon profile' : 'Create an elite salon account'}
          </p>
        </div>

        {/* Error panel */}
        {error && (
          <div className="bg-red-50 text-red-500 text-xs p-4 rounded-sm font-semibold animate-fade-in">
            {error}
          </div>
        )}

        {/* Auth form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none pl-10 pr-4 py-3 text-sm rounded-sm transition-colors duration-200"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. john@example.com"
                className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none pl-10 pr-4 py-3 text-sm rounded-sm transition-colors duration-200"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none pl-10 pr-4 py-3 text-sm rounded-sm transition-colors duration-200"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-luxury-black hover:bg-luxury-gold hover:text-luxury-black text-white font-semibold text-xs tracking-widest py-4 uppercase transition-all duration-300 rounded-sm flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : isLogin ? (
              <>
                <LogIn className="h-4 w-4" />
                <span>Log In</span>
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                <span>Register Account</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AuthPage;

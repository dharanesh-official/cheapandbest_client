import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { User as UserIcon, Lock, Mail, BadgeCheck, CheckCircle } from 'lucide-react';

const Profile: React.FC = () => {
  const { user, updateProfile } = useAuth();

  // Redirect if not logged in
  if (!user) {
    return <Navigate to="/login?redirect=profile" replace />;
  }

  // Form states
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    if (password && password !== confirmPassword) {
      setError('Passwords do not match.');
      setLoading(false);
      return;
    }

    try {
      const res = await updateProfile(name, email, password || undefined);
      if (res.success) {
        setSuccess(true);
        setPassword('');
        setConfirmPassword('');
      } else {
        setError(res.error || 'Failed to update profile.');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred during profile update.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <h1 className="font-serif-luxury text-3xl text-luxury-black font-light uppercase tracking-wider">
        Your Account Profile
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Column: Brief Stats/Card (4 cols) */}
        <div className="lg:col-span-4 bg-white border border-gray-100 p-8 rounded-sm text-center space-y-4">
          <div className="bg-luxury-beige h-20 w-20 flex items-center justify-center rounded-full mx-auto text-luxury-gold border-2 border-luxury-cream">
            <UserIcon className="h-10 w-10" />
          </div>
          <div className="space-y-1">
            <h3 className="font-serif-luxury text-lg font-bold text-luxury-black">{user.name}</h3>
            <p className="text-xs text-gray-400 font-sans-luxury">{user.email}</p>
          </div>
          <div className="pt-4 border-t border-gray-50 flex justify-center">
            <span className="inline-flex items-center space-x-1.5 text-xs text-luxury-gold bg-luxury-black px-3 py-1 rounded-full font-bold uppercase tracking-widest">
              <BadgeCheck className="h-4 w-4" />
              <span>{user.role} Member</span>
            </span>
          </div>
        </div>

        {/* Right Column: Update details Form (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-gray-100 p-8 rounded-sm">
          <form onSubmit={handleSubmit} className="space-y-6">
            <h2 className="font-serif-luxury text-xl text-luxury-black font-light uppercase tracking-wider border-b border-gray-50 pb-3">
              Personal Information
            </h2>

            {success && (
              <div className="flex items-center space-x-2 bg-green-50 text-green-700 text-xs p-4 rounded-sm font-semibold animate-fade-in">
                <CheckCircle className="h-5 w-5 shrink-0 text-green-500" />
                <span>Profile details successfully updated.</span>
              </div>
            )}

            {error && (
              <div className="bg-red-50 text-red-500 text-xs p-4 rounded-sm font-semibold">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 font-sans-luxury">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm transition-colors duration-200"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 font-sans-luxury">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm transition-colors duration-200"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-gray-50 space-y-6">
              <h3 className="font-serif-luxury text-lg text-luxury-black font-light uppercase tracking-wider">
                Change Password (optional)
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 font-sans-luxury">New Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Leave blank to keep current"
                    className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm transition-colors duration-200"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 font-sans-luxury">Confirm Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Leave blank to keep current"
                    className="w-full bg-luxury-beige border border-gray-200 focus:border-luxury-gold focus:outline-none p-3 text-sm rounded-sm transition-colors duration-200"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-luxury-black hover:bg-luxury-gold hover:text-luxury-black text-white font-semibold text-xs tracking-widest px-8 py-4 uppercase transition-all duration-300 rounded-sm flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <span>Save Changes</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;

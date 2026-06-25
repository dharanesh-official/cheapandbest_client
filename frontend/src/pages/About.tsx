import React, { useState, useEffect } from 'react';
import { Sparkles, CheckCircle2 } from 'lucide-react';
import { API_URL } from '../context/AuthContext';

const TEAM = [
  {
    name: 'Antoine Laurent',
    role: 'Master Hair Stylist & Creative Director',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    bio: 'With over 15 years of experience in Paris and London fashion weeks, Antoine specializes in custom French balayage and structured cuts.'
  },
  {
    name: 'Elena Rostova',
    role: 'Senior Esthetician & Skin Specialist',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
    bio: 'Elena is a pioneer in organic skin therapy, certified in anti-aging caviar facials and cellular regeneration treatments.'
  },
  {
    name: 'Marcus Vance',
    role: 'Lead Wellness Therapist & Masseur',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    bio: 'Marcus has mastered Japanese shiatsu and Swedish aromatherapy, tailoring each massage treatment to relieve muscle stress and mental fatigue.'
  }
];

const About: React.FC = () => {
  const [content, setContent] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAboutData = async () => {
      try {
        const res = await fetch(`${API_URL}/content`);
        if (res.ok) {
          const data = await res.json();
          setContent(data);
        }
      } catch (err) {
        console.error('Failed to load about settings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAboutData();
  }, []);

  return (
    <div className="pb-24 space-y-24">
      {/* Page Header */}
      <section className="relative bg-luxury-black py-20 text-center text-white">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center opacity-25" />
        <div className="relative max-w-4xl mx-auto px-4 space-y-4">
          <p className="text-luxury-gold text-xs tracking-[0.4em] uppercase font-semibold">Our Story</p>
          <h1 className="font-serif-luxury text-4xl sm:text-5xl md:text-6xl tracking-wide uppercase font-light">
            Maison de Beauté
          </h1>
          <div className="h-[1px] w-24 bg-luxury-gold mx-auto" />
        </div>
      </section>

      {/* Main Philosophy & Image Block */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          {/* Main Story Image */}
          <div className="lg:col-span-5 relative">
            <div className="absolute inset-4 border border-luxury-gold -z-10 translate-x-3 translate-y-3 rounded-sm" />
            <img
              src={content.about_image_url || 'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=800&q=80'}
              alt="Salon Luxury Suite"
              className="w-full h-[500px] object-cover shadow-lg rounded-sm"
            />
          </div>

          {/* Philosophy details */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <span className="inline-flex items-center space-x-2 text-luxury-gold">
                <Sparkles className="h-4 w-4" />
                <span className="text-xs uppercase tracking-widest font-semibold">The Philosophy</span>
              </span>
              <h2 className="font-serif-luxury text-3xl sm:text-4xl text-luxury-black font-light leading-snug">
                {content.about_title || 'About Maison de Beauté'}
              </h2>
            </div>
            
            <p className="text-gray-600 leading-relaxed font-sans-luxury text-sm sm:text-base">
              {content.about_text || 'Founded with a dedication to timeless elegance, Maison de Beauté provides a sanctuary from the frantic pace of modern life. We believe styling is not just an aesthetic enhancement, but an expression of personal identity and inner harmony.'}
            </p>

            {/* Core Values Bullets */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-luxury-cream">
              {[
                'Certified Organic & Bio Ingredients',
                'Advanced European Techniques',
                'One-on-One Custom Consultations',
                'Sterile, Relaxing Spa Chambers',
                'Tailored Post-Care Consults',
                'Luxury Lounges & Refreshments'
              ].map((value, idx) => (
                <div key={idx} className="flex items-center space-x-3 text-sm text-gray-700">
                  <CheckCircle2 className="h-5 w-5 text-luxury-gold shrink-0" />
                  <span>{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Meet the Masters Section */}
      <section className="bg-luxury-beige py-24 border-t border-b border-luxury-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center space-y-4 max-w-2xl mx-auto">
            <p className="text-luxury-gold text-xs uppercase tracking-[0.35em] font-semibold">The Artisans</p>
            <h2 className="font-serif-luxury text-3xl sm:text-4xl text-luxury-black font-light uppercase tracking-wider">
              Meet Our Stylists & Therapists
            </h2>
            <div className="h-[1px] w-20 bg-luxury-gold mx-auto mt-4" />
            <p className="text-gray-500 text-xs sm:text-sm">Our crew comprises award-winning master artisans with rich backgrounds in cosmetics, styling, and wellness.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {TEAM.map((member, index) => (
              <div
                key={index}
                className="bg-white border border-gray-100 hover:shadow-md transition-shadow duration-300 rounded-sm overflow-hidden flex flex-col items-center text-center p-8 space-y-6"
              >
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-32 h-32 rounded-full object-cover border-4 border-luxury-cream shadow-sm"
                />
                <div className="space-y-2">
                  <h3 className="font-serif-luxury text-lg font-bold text-luxury-black">{member.name}</h3>
                  <p className="text-xs text-luxury-gold-dark font-medium uppercase tracking-widest">{member.role}</p>
                </div>
                <p className="text-xs sm:text-sm text-gray-500 leading-relaxed font-sans-luxury">
                  {member.bio}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;

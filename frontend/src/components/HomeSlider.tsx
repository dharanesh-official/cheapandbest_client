import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { API_URL } from '../context/AuthContext';

export interface Slide {
  id: number;
  image_url: string;
  title: string;
  subtitle: string;
}

const FALLBACK_SLIDES: Slide[] = [
  {
    id: 1,
    image_url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1600&q=80',
    title: 'THE ART OF HAIR',
    subtitle: 'Crafting styles that reflect your unique personality and elegance'
  },
  {
    id: 2,
    image_url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1600&q=80',
    title: 'REJUVENATE YOUR SKIN',
    subtitle: 'Indulge in our luxurious facial treatments and organic skincare'
  },
  {
    id: 3,
    image_url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1600&q=80',
    title: 'PREMIUM SPA RETREAT',
    subtitle: 'Relax and unwind with our expert massage and wellness therapies'
  }
];

const HomeSlider: React.FC = () => {
  const [slides, setSlides] = useState<Slide[]>(FALLBACK_SLIDES);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSlides = async () => {
      try {
        const res = await fetch(`${API_URL}/slider`);
        if (res.ok) {
          const data = await res.json();
          if (data && data.length > 0) {
            setSlides(data);
          }
        }
      } catch (err) {
        console.error('Failed to load slider images from backend:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSlides();
  }, []);

  // Autoplay functionality
  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      handleNext();
    }, 6000);
    return () => clearInterval(timer);
  }, [currentIndex, slides.length]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  if (loading && slides.length === 0) {
    return (
      <div className="h-[70vh] bg-luxury-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-luxury-gold"></div>
      </div>
    );
  }

  return (
    <div className="relative h-[75vh] min-h-[500px] w-full overflow-hidden bg-luxury-black">
      {/* Slides Container */}
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            index === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        >
          {/* Background Image */}
          <div
            className="absolute inset-0 bg-cover bg-center transform scale-105 transition-transform duration-10000 ease-linear"
            style={{ backgroundImage: `url(${slide.image_url})` }}
          />
          {/* Dark Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-black/80" />

          {/* Centered Content */}
          <div className="absolute inset-0 flex items-center justify-center text-center px-4 z-20">
            <div className="max-w-4xl mx-auto space-y-6">
              {index === currentIndex && (
                <>
                  <p className="text-luxury-gold text-xs sm:text-sm font-semibold tracking-[0.4em] uppercase animate-fade-in opacity-0" style={{ animationDelay: '0.2s' }}>
                    Maison de Beauté
                  </p>
                  <h1 className="font-serif-luxury text-3xl sm:text-5xl md:text-7xl text-white font-light tracking-wide leading-tight uppercase animate-fade-in opacity-0" style={{ animationDelay: '0.4s' }}>
                    {slide.title}
                  </h1>
                  <p className="text-gray-300 text-sm sm:text-lg max-w-xl mx-auto font-sans-luxury tracking-wide leading-relaxed animate-fade-in opacity-0" style={{ animationDelay: '0.6s' }}>
                    {slide.subtitle}
                  </p>
                  <div className="pt-4 animate-fade-in opacity-0" style={{ animationDelay: '0.8s' }}>
                    <Link
                      to="/products"
                      className="inline-block bg-luxury-gold hover:bg-luxury-gold-dark text-luxury-black font-semibold text-xs tracking-[0.2em] px-8 py-3.5 border border-luxury-gold hover:border-luxury-gold-dark transition-all duration-300 uppercase rounded-sm"
                    >
                      Shop Products
                    </Link>
                    <Link
                      to="/services"
                      className="inline-block bg-transparent hover:bg-white/10 text-white font-semibold text-xs tracking-[0.2em] px-8 py-3.5 border border-white hover:border-luxury-gold transition-all duration-300 ml-4 uppercase rounded-sm"
                    >
                      Our Services
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      ))}

      {/* Nav Arrows */}
      {slides.length > 1 && (
        <>
          <button
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-30 p-2 rounded-full border border-white/20 bg-black/30 text-white hover:bg-luxury-gold hover:text-luxury-black hover:border-luxury-gold transition-all duration-300 cursor-pointer"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-30 p-2 rounded-full border border-white/20 bg-black/30 text-white hover:bg-luxury-gold hover:text-luxury-black hover:border-luxury-gold transition-all duration-300 cursor-pointer"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </>
      )}

      {/* Slide Navigation Dots */}
      {slides.length > 1 && (
        <div className="absolute bottom-6 left-0 right-0 z-30 flex justify-center space-x-3">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                index === currentIndex ? 'w-8 bg-luxury-gold' : 'w-1.5 bg-white/40 hover:bg-white/70'
              } cursor-pointer`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default HomeSlider;

"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Slider {
  id: number | string;
  title: string;
  subtitle: string;
  image_url: string;
  redirect_url: string;
}

const FALLBACK_SLIDERS: Slider[] = [
  {
    id: "fb1",
    title: "The Art of Wellness.",
    subtitle: "Curating high-performance pharmaceuticals and exclusive wellness essentials for the modern lifestyle.",
    image_url: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=2670",
    redirect_url: "/medicines"
  },
  {
    id: "fb2",
    title: "Precision Science.",
    subtitle: "Merging clinical excellence with a luxury experience for your ultimate well-being.",
    image_url: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=2670",
    redirect_url: "/medicines"
  }
];

export default function HeroSlider({ sliders: initialSliders }: { sliders: Slider[] }) {
  const sliders = initialSliders?.length > 0 ? initialSliders : FALLBACK_SLIDERS;
  const [current, setCurrent] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (sliders.length <= 1) return;
    const interval = setInterval(() => {
      handleNext();
    }, 7000);
    return () => clearInterval(interval);
  }, [sliders.length, current]);

  const handleNext = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrent((prev) => (prev + 1) % sliders.length);
    setTimeout(() => setIsAnimating(false), 800);
  };

  const handlePrev = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrent((prev) => (prev - 1 + sliders.length) % sliders.length);
    setTimeout(() => setIsAnimating(false), 800);
  };

  const slider = sliders[current];

  return (
    <section className="relative h-[100vh] lg:h-[90vh] bg-zinc-950 overflow-hidden">
      {/* Horizontal Slider Track */}
      <div 
        className="flex h-full transition-transform duration-1000 ease-in-out"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {sliders.map((s, i) => (
          <div key={s.id || i} className="relative w-full h-full flex-shrink-0">
            {/* Background Overlay */}
            <div className="absolute inset-0 bg-zinc-950/30 z-10" />
            <Image 
              src={s.image_url} 
              alt={s.title} 
              fill 
              className="object-cover" 
              priority={i === 0}
            />
            
            {/* Content for this slide (static or animated per slide) */}
            <div className="relative z-20 h-full max-w-7xl mx-auto px-6 lg:px-8 w-full flex items-center">
              <div className={`max-w-2xl bg-white/75 backdrop-blur-2xl p-8 md:p-12 lg:p-20 rounded-[2rem] lg:rounded-[3rem] border border-white/50 shadow-2xl transition-all duration-1000 ${
                i === current ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-12 scale-95"
              }`}>
                <h1 className="font-serif text-2xl sm:text-3xl md:text-5xl lg:text-6xl text-zinc-950 leading-tight tracking-tighter mb-4 lg:mb-6 whitespace-nowrap overflow-hidden text-ellipsis">
                  {s.title.split(' ').map((word, idx) => (
                    <span key={idx}>
                      {(word.toLowerCase().includes('wellness') || word.toLowerCase().includes('art') || word.toLowerCase().includes('science')) ? <span className="italic">{word} </span> : word + ' '}
                    </span>
                  ))}
                </h1>
                <p className="text-sm md:text-base lg:text-lg text-zinc-500 font-medium mb-8 lg:mb-10 max-w-md leading-relaxed">
                  {s.subtitle}
                </p>
                <div className="flex flex-wrap gap-6 items-center">
                  <Link 
                    href={s.redirect_url || "/medicines"} 
                    className="bg-zinc-900 text-white px-10 py-5 rounded-full font-black text-xs uppercase tracking-widest hover:bg-zinc-800 transition-all shadow-2xl active:scale-95"
                  >
                    View
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Slider Nav Controls - Centered Vertically */}
      {sliders.length > 1 && (
        <div className="absolute inset-x-6 lg:inset-x-12 top-1/2 -translate-y-1/2 z-30 flex justify-between pointer-events-none">
          <button 
            onClick={handlePrev}
            className="w-16 h-16 rounded-full border border-white/10 flex items-center justify-center text-white hover:bg-white hover:text-zinc-900 transition-all backdrop-blur-md active:scale-90 pointer-events-auto shadow-2xl group/nav"
            disabled={isAnimating}
          >
            <ChevronLeft className="w-8 h-8 group-hover/nav:-translate-x-1 transition-transform" />
          </button>
          <button 
            onClick={handleNext}
            className="w-16 h-16 rounded-full border border-white/10 flex items-center justify-center text-white hover:bg-white hover:text-zinc-900 transition-all backdrop-blur-md active:scale-90 pointer-events-auto shadow-2xl group/nav"
            disabled={isAnimating}
          >
            <ChevronRight className="w-8 h-8 group-hover/nav:translate-x-1 transition-transform" />
          </button>
        </div>
      )}

      {/* Slide Indicators - Bottom Centered */}
      {sliders.length > 1 && (
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-30 flex gap-3 bg-black/10 backdrop-blur-xl p-2.5 rounded-full border border-white/10">
          {sliders.map((_, i) => (
            <button 
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-1.5 transition-all duration-500 rounded-full ${
                i === current ? "w-12 bg-white" : "w-3 bg-white/30 hover:bg-white/50"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}

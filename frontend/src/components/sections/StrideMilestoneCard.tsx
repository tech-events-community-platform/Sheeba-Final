import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DEFAULT_LANDING_CONTENT } from '../../config/landingDefaults';
import type { TrustedBySectionContent } from '../../types/landing';

interface StrideMilestoneCardProps {
  className?: string;
  compact?: boolean;
  content?: TrustedBySectionContent;
}

export const StrideMilestoneCard: React.FC<StrideMilestoneCardProps> = ({
  className = '',
  compact = false,
  content = DEFAULT_LANDING_CONTENT.trustedBy,
}) => {
  const slides = content.slides.length > 0 ? content.slides : DEFAULT_LANDING_CONTENT.trustedBy.slides;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const safeIndex = currentIndex % slides.length;

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 4500);

    return () => clearInterval(interval);
  }, [isPaused, slides.length]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  if (compact) {
    const slide = slides[safeIndex];
    return (
      <div
        className={`bg-gradient-to-r from-white via-[#FAF7F5] to-[#F4EFEB] rounded-2xl border border-[#E8DDD7] p-4 sm:p-5 shadow-xs relative overflow-hidden ${className}`}
      >
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="w-full sm:w-44 shrink-0 rounded-xl overflow-hidden border border-[#E8DDD7] shadow-xs bg-[#24171A]">
            <img
              src={slide.posterUrl}
              alt={slide.title}
              className="w-full h-auto aspect-[1280/589] object-contain block"
              loading="lazy"
            />
          </div>
          <div className="space-y-1 flex-1 min-w-0 w-full">
            <h4 className="font-serif text-base font-bold text-[#2D1F23]">
              {slide.title}
            </h4>
            <p className="text-xs text-gray-700 leading-relaxed font-normal">
              {slide.description}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Top Section Title: Large, dark font like rest of section titles, no pill or orange bullet */}
      <div className="text-center">
        <h2 className="font-serif text-3xl sm:text-4xl font-extrabold text-[#2D1F23] tracking-tight">
          {content.heading}
        </h2>
      </div>

      {/* Big Rectangle Container with Horizontal Carousel */}
      <div
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="group relative rounded-3xl overflow-hidden border border-[#E8DDD7] shadow-lg bg-[#1e1416] min-h-[340px] sm:min-h-[400px]"
      >
        {/* Horizontal Sliding Track */}
        <div
          className="flex transition-transform duration-700 ease-out h-full"
          style={{ transform: `translateX(-${safeIndex * 100}%)` }}
        >
          {slides.map((slide) => (
            <div
              key={slide.id}
              className="w-full shrink-0 relative min-h-[340px] sm:min-h-[400px] flex items-end justify-end overflow-hidden"
            >
              {/* Poster Image: Unobstructed and clear */}
              <img
                src={slide.posterUrl}
                alt={slide.title}
                className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
              />

              {/* Gentle bottom-only fade so the picture is fully visible without excess black shadow */}
              <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none" />

              {/* Title & Description in bottom right corner (where underlined in yellow) */}
              <div className="relative z-10 p-6 sm:p-8 max-w-xl text-left ml-auto space-y-1.5 pb-8 sm:pb-9">
                <h3 className="font-serif text-lg sm:text-xl font-bold text-white tracking-tight leading-snug drop-shadow-md">
                  {slide.title}
                </h3>

                <p className="font-sans text-xs sm:text-sm text-white/95 leading-relaxed font-normal drop-shadow-sm">
                  {slide.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Small Left Arrow */}
        {slides.length > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous slide"
            className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/45 hover:bg-black/75 backdrop-blur-md text-white flex items-center justify-center transition-all cursor-pointer border border-white/20 shadow-md hover:scale-105"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {/* Small Right Arrow */}
        {slides.length > 1 && (
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next slide"
            className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/45 hover:bg-black/75 backdrop-blur-md text-white flex items-center justify-center transition-all cursor-pointer border border-white/20 shadow-md hover:scale-105"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}

        {/* Dot Indicators */}
        {slides.length > 1 && (
          <div className="absolute bottom-3 left-6 sm:left-8 z-20 flex items-center gap-1.5">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${safeIndex === idx
                  ? 'w-7 bg-white'
                  : 'w-2 bg-white/40 hover:bg-white/70'
                  }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

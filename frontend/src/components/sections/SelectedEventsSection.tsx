import React, { useState, useRef, useCallback } from 'react';
import { ZoomIn } from 'lucide-react';
import FadeIn from '../FadeIn';
import { SelectedEventLightbox, type PortfolioEvent } from './SelectedEventLightbox';

const FEATURED_EVENTS: PortfolioEvent[] = [
  {
    image: '/mint.webp',
    images: ['/mint.webp'],
    category: 'INSTITUTIONAL EVENTS',
    title: 'MInT',
    description:
      'Organizing the celebration of MInT’s 50 year milestone, bringing people together to mark five decades of achievement.',
    imagePosition: 'object-[center_42%]',
  },
  {
    image: '/hackathon.webp',
    images: ['/hackathon.webp'],
    category: 'TECHNOLOGY & INNOVATION',
    title: 'IS Hub × Vision Vertex',
    description:
      'A hackathon bringing university students together to design and build innovative agentic AI solutions.',
    imagePosition: 'object-center',
  },
  {
    image: '/entena.webp',
    images: ['/entena.webp'],
    category: 'COMMUNITY & SOCIAL IMPACT',
    title: 'Her Space',
    description:
      'A monthly fundraising social gathering initiative supporting homeless children and women.',
    imagePosition: 'object-[center_65%]',
  },
];

export const SelectedEventsSection: React.FC = () => {
  const [activeEvent, setActiveEvent] = useState<PortfolioEvent | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const triggerRef = useRef<HTMLElement | null>(null);

  const openLightbox = (event: PortfolioEvent, imageIndex = 0, eventTarget?: HTMLElement) => {
    triggerRef.current = eventTarget || (document.activeElement as HTMLElement);
    setActiveEvent(event);
    setActiveImageIndex(imageIndex);
  };

  const closeLightbox = useCallback(() => {
    setActiveEvent(null);
    setActiveImageIndex(0);
    if (triggerRef.current) {
      triggerRef.current.focus();
      triggerRef.current = null;
    }
  }, []);

  return (
    <section
      id="selected-events"
      aria-labelledby="selected-events-heading"
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-14 scroll-mt-28"
    >
      <FadeIn direction="up">
        <div className="text-center space-y-3.5 max-w-2xl mx-auto">
          <h2
            id="selected-events-heading"
            className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2D1F23] tracking-tight"
          >
            Events We&apos;ve Brought to Life
          </h2>
          <p className="text-sm sm:text-base text-[#2D1F23]/80 leading-relaxed font-medium">
            From institutional milestones to community initiatives and emerging technology, we help bring meaningful events to life through thoughtful organization and execution.
          </p>
        </div>
      </FadeIn>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {FEATURED_EVENTS.map((event, index) => (
          <FadeIn
            key={event.title}
            direction="up"
            delay={index * 120}
            className={`h-full ${index === 2
              ? 'md:col-span-2 md:max-w-md md:mx-auto lg:col-span-1 lg:max-w-none w-full'
              : 'w-full'
            }`}
          >
            <article className="group flex flex-col h-full bg-white rounded-2xl sm:rounded-3xl border border-[#E8DDD7] overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 ease-out hover:-translate-y-1 motion-reduce:hover:translate-y-0 motion-reduce:transition-none">
              <button
                type="button"
                onClick={(e) => openLightbox(event, 0, e.currentTarget)}
                aria-haspopup="dialog"
                aria-label={`View photo of ${event.title}`}
                className="relative w-full aspect-[4/3] overflow-hidden bg-[#2D1F23]/5 cursor-zoom-in group/img text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#63474D] focus-visible:ring-offset-2"
              >
                <img
                  src={event.image}
                  alt={`Photograph from ${event.title}`}
                  loading="lazy"
                  decoding="async"
                  className={`w-full h-full object-cover ${event.imagePosition} group-hover:scale-105 group-focus/img:scale-105 transition-transform duration-500 ease-out motion-reduce:transform-none`}
                />
                <div className="absolute inset-0 bg-[#2D1F23]/15 opacity-0 group-hover/img:opacity-100 group-focus/img:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-medium shadow-sm transform translate-y-1 group-hover/img:translate-y-0 group-focus/img:translate-y-0 transition-transform duration-300 motion-reduce:transform-none">
                    <ZoomIn className="w-3.5 h-3.5 text-white/90" />
                    <span>View Photo</span>
                  </span>
                </div>
              </button>

              <div className="flex flex-col flex-1 p-6 sm:p-7">
                <span className="text-[11px] font-bold tracking-wider uppercase text-[#a2666f] mb-2">
                  {event.category}
                </span>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#2D1F23] tracking-tight leading-snug mb-3">
                  {event.title}
                </h3>
                <p className="font-sans text-sm text-gray-700 leading-relaxed font-normal flex-1">
                  {event.description}
                </p>
              </div>
            </article>
          </FadeIn>
        ))}
      </div>

      <SelectedEventLightbox
        activeEvent={activeEvent}
        activeImageIndex={activeImageIndex}
        setActiveImageIndex={setActiveImageIndex}
        onClose={closeLightbox}
      />
    </section>
  );
};

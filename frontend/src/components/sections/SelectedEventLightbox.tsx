import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export interface PortfolioEvent {
  image: string;
  images?: string[];
  category: string;
  title: string;
  description: string;
  imagePosition?: string;
}

interface Props {
  activeEvent: PortfolioEvent | null;
  activeImageIndex: number;
  setActiveImageIndex: React.Dispatch<React.SetStateAction<number>>;
  onClose: () => void;
}

export const SelectedEventLightbox: React.FC<Props> = ({
  activeEvent,
  activeImageIndex,
  setActiveImageIndex,
  onClose,
}) => {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const activeEventImages = activeEvent?.images && activeEvent.images.length > 0
    ? activeEvent.images
    : activeEvent
      ? [activeEvent.image]
      : [];

  const hasMultipleImages = activeEventImages.length > 1;

  const goToNext = () => {
    if (activeEventImages.length <= 1) return;
    setActiveImageIndex((prev) => (prev + 1) % activeEventImages.length);
  };

  const goToPrev = () => {
    if (activeEventImages.length <= 1) return;
    setActiveImageIndex((prev) => (prev - 1 + activeEventImages.length) % activeEventImages.length);
  };

  useEffect(() => {
    if (!activeEvent) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight' && hasMultipleImages) {
        e.preventDefault();
        setActiveImageIndex((prev) => (prev + 1) % activeEventImages.length);
      } else if (e.key === 'ArrowLeft' && hasMultipleImages) {
        e.preventDefault();
        setActiveImageIndex((prev) => (prev - 1 + activeEventImages.length) % activeEventImages.length);
      } else if (e.key === 'Tab') {
        const focusable = document.querySelectorAll<HTMLElement>(
          '#lightbox-dialog button:not([disabled]), #lightbox-dialog [tabindex="0"]'
        );
        if (focusable.length > 0) {
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeEvent, hasMultipleImages, activeEventImages.length, onClose, setActiveImageIndex]);

  if (!activeEvent) return null;

  return createPortal(
    <div
      id="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      aria-describedby="lightbox-description"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-8 bg-black/85 backdrop-blur-md transition-opacity duration-300"
    >
      <div
        id="lightbox-dialog"
        className="relative max-w-5xl w-full max-h-[92vh] flex flex-col items-center justify-center animate-in fade-in zoom-in-95 duration-200 motion-reduce:animate-none"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close image preview"
          className="absolute -top-11 right-0 sm:-top-12 sm:right-0 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 cursor-pointer z-20"
        >
          <X className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>

        <div className="relative flex items-center justify-center w-full max-h-[72vh] sm:max-h-[78vh] overflow-hidden rounded-xl sm:rounded-2xl bg-black/40 shadow-2xl">
          <img
            src={activeEventImages[activeImageIndex]}
            alt={`${activeEvent.title} - photo ${activeImageIndex + 1}`}
            className="max-h-[72vh] sm:max-h-[78vh] w-auto max-w-full object-contain rounded-lg select-none"
          />

          {hasMultipleImages && (
            <button
              type="button"
              onClick={goToPrev}
              aria-label="Previous photograph"
              className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 p-2.5 sm:p-3 rounded-full bg-black/50 hover:bg-black/80 text-white backdrop-blur-md transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 z-10"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          )}

          {hasMultipleImages && (
            <button
              type="button"
              onClick={goToNext}
              aria-label="Next photograph"
              className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-2.5 sm:p-3 rounded-full bg-black/50 hover:bg-black/80 text-white backdrop-blur-md transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 z-10"
            >
              <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          )}
        </div>

        <div className="w-full mt-3 px-1 sm:px-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-white">
          <div>
            <span className="text-[10px] sm:text-xs font-semibold tracking-wider uppercase text-[#f49390] block">
              {activeEvent.category}
            </span>
            <h4 id="lightbox-title" className="font-serif text-base sm:text-lg font-bold text-white tracking-tight">
              {activeEvent.title}
            </h4>
          </div>

          <div className="flex items-center gap-3">
            <p id="lightbox-description" className="text-xs text-white/75 line-clamp-1 max-w-md hidden md:block">
              {activeEvent.description}
            </p>
            {hasMultipleImages && (
              <span className="text-xs font-medium text-white/90 bg-white/10 px-2.5 py-1 rounded-full backdrop-blur-md shrink-0">
                {activeImageIndex + 1} / {activeEventImages.length}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

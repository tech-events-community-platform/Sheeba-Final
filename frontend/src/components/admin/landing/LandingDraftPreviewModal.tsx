import React, { useEffect, useRef, useState } from 'react';
import { Monitor, Smartphone, X } from 'lucide-react';
import type { LandingPageContent } from '../../../types/landing';
import { LandingPageView } from '../../landing/LandingPageView';

interface LandingDraftPreviewModalProps {
  isOpen: boolean;
  content: LandingPageContent;
  hasUnsavedEdits: boolean;
  onClose: () => void;
}

export const LandingDraftPreviewModal: React.FC<LandingDraftPreviewModalProps> = ({
  isOpen,
  content,
  hasUnsavedEdits,
  onClose,
}) => {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [blockedHrefNotice, setBlockedHrefNotice] = useState<string | null>(null);
  const previewScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleClose = () => {
      setBlockedHrefNotice(null);
      onClose();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleClosePreview = () => {
    setBlockedHrefNotice(null);
    onClose();
  };

  const handlePreviewLinkCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    const anchor = (e.target as HTMLElement | null)?.closest('a');
    if (!anchor) return;

    const href = anchor.getAttribute('href') || '';
    e.preventDefault();
    e.stopPropagation();

    if (href.startsWith('#') && href.length > 1) {
      const targetId = href.slice(1);
      const targetEl = previewScrollRef.current
        ? Array.from(previewScrollRef.current.querySelectorAll('[id]')).find(
            (el) => el.id === targetId
          )
        : null;
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    setBlockedHrefNotice(`Links are disabled in draft preview (${href || 'external link'}).`);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="Landing Page Draft Preview"
    >
      {/* Preview Toolbar */}
      <div className="bg-[#2D1F23] text-white px-4 sm:px-6 py-3 border-b border-[#AA767C]/40 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-sm font-serif font-bold">Draft Preview</span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
              hasUnsavedEdits
                ? 'bg-amber-400/20 text-amber-200 border border-amber-300/30'
                : 'bg-emerald-400/20 text-emerald-200 border border-emerald-300/30'
            }`}
          >
            {hasUnsavedEdits ? 'Includes unsaved local edits' : 'Matches saved draft'}
          </span>
          <span className="text-[11px] text-[#E8DDD7] hidden lg:inline">
            Unpublished changes are visible only in this preview.
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#432f33] p-1 rounded-xl border border-[#AA767C]/30">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                viewport === 'desktop' ? 'bg-[#63474D] text-white' : 'text-[#E8DDD7] hover:text-white'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                viewport === 'mobile' ? 'bg-[#63474D] text-white' : 'text-[#E8DDD7] hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleClosePreview}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-[#2D1F23] text-xs font-bold hover:bg-[#FAF7F5] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Close Preview</span>
          </button>
        </div>
      </div>

      {blockedHrefNotice && (
        <div className="bg-[#63474D] text-white px-4 py-2 text-xs flex items-center justify-between border-b border-[#FFA686]/30 shrink-0">
          <span>{blockedHrefNotice}</span>
          <button
            type="button"
            onClick={() => setBlockedHrefNotice(null)}
            className="text-[#FFA686] hover:underline font-bold cursor-pointer ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Preview Canvas */}
      <div
        ref={previewScrollRef}
        onClickCapture={handlePreviewLinkCapture}
        className="flex-1 overflow-y-auto bg-[#23171a] p-2 sm:p-6"
      >
        <div
          className={`bg-[#fcfafc] min-h-full transition-all duration-300 shadow-2xl overflow-hidden ${
            viewport === 'mobile'
              ? 'max-w-[390px] mx-auto rounded-3xl border-4 border-[#432f33]'
              : 'max-w-7xl mx-auto rounded-2xl border border-[#E8DDD7]'
          }`}
        >
          <LandingPageView content={content} showFooter={true} previewMode={true} />
        </div>
      </div>
    </div>
  );
};

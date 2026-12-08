import React from 'react';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { Button } from '../../ui/Button';

interface ExhibitorAppSubmittedModalProps {
  summary: any | null;
  onBrowseMore: () => void;
  onGoToBooths: () => void;
}

export const ExhibitorAppSubmittedModal: React.FC<ExhibitorAppSubmittedModalProps> = ({
  summary,
  onBrowseMore,
  onGoToBooths,
}) => {
  if (!summary) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div onClick={onBrowseMore} className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" />
      <div className="relative bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-gray-100 z-10 space-y-5 animate-fade-in text-center">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">Request Received</span>
          <h3 className="font-serif font-bold text-xl text-[#2D1F23]">Exhibition Request Sent!</h3>
          <p className="text-xs text-gray-500">for <strong className="text-[#2D1F23]">{summary.eventTitle}</strong></p>
        </div>
        <div className="p-4 bg-amber-50/80 border border-amber-200/90 rounded-2xl text-left space-y-2 text-xs text-amber-950">
          <div className="flex items-center gap-1.5 font-bold text-amber-900"><Clock className="w-4 h-4 text-amber-600 shrink-0" /><span>Status: Awaiting Organizer Approval</span></div>
          <p className="text-[11px] leading-relaxed text-amber-900">
            The event organizer will review your business profile, requested floor space ({summary.spaceRequested} m²), and showcase description.
          </p>
          <div className="p-2.5 bg-white/80 rounded-xl border border-amber-200 text-[11px] text-amber-900 leading-normal font-medium">
            <strong>Next:</strong> Track this request in <strong>My Booths &amp; Applications</strong>. Once the organizer agrees to the deal, your status will update to <strong>Dealt</strong>.
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <button type="button" onClick={onBrowseMore} className="w-full py-2.5 px-4 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer">Browse More Events</button>
          <Button variant="primary" size="sm" className="w-full py-2.5 font-bold" onClick={onGoToBooths} icon={<ArrowRight className="w-3.5 h-3.5" />}>Go to My Booths</Button>
        </div>
      </div>
    </div>
  );
};

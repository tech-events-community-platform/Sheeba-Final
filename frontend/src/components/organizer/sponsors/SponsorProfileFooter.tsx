import React from 'react';
import { Handshake, ShieldCheck, XCircle } from 'lucide-react';
import type { ISponsorRelationshipItem } from '../../../types/sponsorship';

interface SponsorProfileFooterProps {
  dealItem?: ISponsorRelationshipItem | null;
  actionLoading: boolean;
  onAccept: () => void;
  onToggleSharing: (allow: boolean) => void;
}

export const SponsorProfileFooter: React.FC<SponsorProfileFooterProps> = ({
  dealItem, actionLoading, onAccept, onToggleSharing,
}) => {
  if (!dealItem) return null;

  if (dealItem.deal_status === 'DEAL_ACCEPTED') {
    return (
      <div className="p-5 bg-emerald-50/50 border-t border-emerald-100 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-emerald-600" />Attendee Sharing Permission</span>
          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${dealItem.allow_attendee_sharing ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-700'}`}>
            {dealItem.allow_attendee_sharing ? 'Enabled' : 'Disabled'}
          </span>
        </div>
        <p className="text-[11px] text-gray-500 leading-relaxed">
          {dealItem.allow_attendee_sharing
            ? 'This sponsor is currently authorized to view verified checked-in attendee names for this event. You can revoke this at any time.'
            : 'Attendee sharing is currently withheld. The sponsor cannot view check-in records until you explicitly allow it.'}
        </p>
        {dealItem.allow_attendee_sharing ? (
          <button type="button" disabled={actionLoading} onClick={() => onToggleSharing(false)} className="w-full py-2.5 px-4 rounded-xl border border-red-300 text-red-600 hover:bg-red-50 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50">
            <XCircle className="w-4 h-4" /><span>Revoke Attendee Sharing</span>
          </button>
        ) : (
          <button type="button" disabled={actionLoading} onClick={() => onToggleSharing(true)} className="w-full py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-black text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50">
            <ShieldCheck className="w-4 h-4 text-emerald-400" /><span>Allow Sharing Attendee Info</span>
          </button>
        )}
      </div>
    );
  }

  if (dealItem.deal_status === 'INTERESTED') {
    return (
      <div className="p-5 bg-white border-t border-gray-100 flex items-center">
        <button type="button" disabled={actionLoading} onClick={onAccept} className="w-full py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50">
          <Handshake className="w-4 h-4" /><span>Deal</span>
        </button>
      </div>
    );
  }

  return null;
};

import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ExternalLink, FileText, RotateCcw, XCircle } from 'lucide-react';
import type { ISponsorshipDeal } from '../../../types/sponsorship';
import { DealStatusBadge } from './DealStatusBadge';

interface DealCardHeaderProps {
  deal: ISponsorshipDeal;
  app: any;
  pitchId: string;
  updatingId: string | null;
  onUpdateStatus: (dealId: string, newStatus: 'INTERESTED' | 'DECLINED') => void;
}

export const DealCardHeader: React.FC<DealCardHeaderProps> = ({
  deal,
  app,
  pitchId,
  updatingId,
  onUpdateStatus,
}) => (
  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-gray-100 pb-4">
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-2">
        {app.category && (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#FFA686]/20 text-[#63474D] border border-[#FFA686]/30">
            {app.category}
          </span>
        )}
        {app.event_type && (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-700">
            {app.event_type}
          </span>
        )}
        <DealStatusBadge status={deal.status} />
      </div>

      <h3 className="text-xl font-bold text-gray-900">
        {app.event_title || 'Sponsorship Application'}
      </h3>
      <p className="text-xs text-gray-500">
        Organized by {app.organizer_organization || app.organizer_name || 'Event Host'}
      </p>
    </div>

    <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
      {(deal.status === 'DEAL_ACCEPTED' || deal.status === 'APPROVED') && (
        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Deal Confirmed</span>
          </div>
          <Link
            to="/sponsor/events"
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 transition-colors shadow-xs"
            title="Open My Events to view granted activations and attendees"
          >
            <span>Go to My Events</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {deal.status === 'REJECTED' && (
        <Link
          to={`/sponsor/applications/${pitchId}`}
          className="px-4 py-2 rounded-xl bg-[#63474D] hover:bg-[#4E373C] text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#FFA686]" />
          <span>Re-apply / Revise Proposal</span>
        </Link>
      )}

      {deal.status === 'INTERESTED' && (
        <>
          <Link
            to={`/sponsor/applications/${pitchId}`}
            className="px-4 py-2 rounded-xl bg-[#63474D] hover:bg-[#4E373C] text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-[#FFA686]" />
            <span>Submit Formal Proposal</span>
          </Link>
          <button
            type="button"
            disabled={updatingId === deal.id}
            onClick={() => onUpdateStatus(deal.id, 'DECLINED')}
            className="px-3.5 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-600 font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <XCircle className="w-3.5 h-3.5 text-gray-400" />
            <span>Archive</span>
          </button>
        </>
      )}

      {deal.status === 'DECLINED' && (
        <button
          type="button"
          disabled={updatingId === deal.id}
          onClick={() => onUpdateStatus(deal.id, 'INTERESTED')}
          className="px-3.5 py-2 rounded-xl bg-[#63474D] hover:bg-[#4E373C] text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-[#FFA686]" />
          <span>Restore to Saved</span>
        </button>
      )}

      {pitchId && (
        <Link
          to={`/sponsor/applications/${pitchId}`}
          className="p-2 text-gray-400 hover:text-[#63474D] rounded-xl hover:bg-[#FAF7F5] transition-colors"
          title="View pitch details"
        >
          <ExternalLink className="w-4 h-4" />
        </Link>
      )}
    </div>
  </div>
);

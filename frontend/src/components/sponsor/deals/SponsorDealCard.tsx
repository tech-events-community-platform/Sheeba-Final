import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Calendar, Clock, MapPin, RotateCcw, Users } from 'lucide-react';
import type { ISponsorshipDeal, SponsorshipDealStatus } from '../../../types/sponsorship';
import { DealCardHeader } from './DealCardHeader';
import { DealContactBoxes } from './DealContactBoxes';
import { DealNotesSection } from './DealNotesSection';

interface SponsorDealCardProps {
  deal: ISponsorshipDeal;
  isEditingNotes: boolean;
  notesDraft: string;
  updatingId: string | null;
  onUpdateStatus: (dealId: string, newStatus: 'INTERESTED' | 'DECLINED') => void;
  onStartEditNotes: (dealId: string, existingNotes: string) => void;
  onChangeNotesDraft: (val: string) => void;
  onCancelEditNotes: () => void;
  onSaveNotes: (dealId: string, status: SponsorshipDealStatus) => void;
}

export const SponsorDealCard: React.FC<SponsorDealCardProps> = ({
  deal,
  isEditingNotes,
  notesDraft,
  updatingId,
  onUpdateStatus,
  onStartEditNotes,
  onChangeNotesDraft,
  onCancelEditNotes,
  onSaveNotes,
}) => {
  const app = deal.application || (deal as any);
  const pitchId = deal.application_id || app.id;

  return (
    <div className="bg-white rounded-3xl p-6 border border-[#AA767C]/15 shadow-sm space-y-5 transition-shadow hover:shadow-md">
      <DealCardHeader
        deal={deal}
        app={app}
        pitchId={pitchId}
        updatingId={updatingId}
        onUpdateStatus={onUpdateStatus}
      />

      {(app.expected_date || app.location || app.expected_attendees) && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-gray-600">
          {app.expected_date && (
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#63474D]" />
              <span>{app.expected_date}</span>
            </div>
          )}
          {app.location && (
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#63474D]" />
              <span>{app.location}</span>
            </div>
          )}
          {app.expected_attendees !== undefined && (
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#63474D]" />
              <span>{app.expected_attendees.toLocaleString()} Estimated Attendees</span>
            </div>
          )}
        </div>
      )}

      <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div>
          <span className="text-gray-400 font-bold uppercase text-[10px] block">Selected Tier</span>
          <span className="font-bold text-gray-900 text-sm">
            {deal.package_name || 'Custom Sponsorship Tier'}
          </span>
        </div>

        <div>
          <span className="text-gray-400 font-bold uppercase text-[10px] block">
            Pledged / Budget
          </span>
          <span className="font-serif font-bold text-[#63474D] text-base">
            {(deal.pledged_amount || app.funding_goal || 0).toLocaleString()}{' '}
            {app.currency || 'ETB'}
          </span>
        </div>

        <div>
          <span className="text-gray-400 font-bold uppercase text-[10px] block">
            Application Date
          </span>
          <span className="text-gray-700 font-medium">
            {new Date(deal.created_at).toLocaleDateString()}
          </span>
        </div>
      </div>

      {deal.proposal_message && (
        <div className="p-4 bg-[#FAF7F5] rounded-2xl border border-[#63474D]/15 space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#63474D] block">
            Submitted Proposal Message
          </span>
          <p className="text-xs text-gray-700 leading-relaxed italic">"{deal.proposal_message}"</p>
        </div>
      )}

      {deal.status === 'PENDING' && (
        <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 flex items-start gap-3">
          <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-xs font-bold text-amber-900">Under Admin Review</p>
            <p className="text-xs text-amber-800 leading-relaxed">
              Your sponsorship application has been received and is currently being evaluated by the Sheeba team. Admin decisions are typically communicated within 1-2 business days.
            </p>
          </div>
        </div>
      )}

      {deal.status === 'REJECTED' && (
        <div className="p-4 bg-rose-50 rounded-2xl border border-rose-200 space-y-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-bold text-rose-900">Feedback from Sheeba Administration</p>
              <p className="text-xs text-rose-800 leading-relaxed">
                {deal.rejection_reason ||
                  'This application was not approved by Sheeba Administration. You can review requirements and re-apply.'}
              </p>
            </div>
          </div>
          <div className="pt-1 flex items-center justify-end">
            <Link
              to={`/sponsor/applications/${pitchId}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-700 text-white text-xs font-bold hover:bg-rose-800 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Revise & Re-apply</span>
            </Link>
          </div>
        </div>
      )}

      <DealContactBoxes status={deal.status} app={app} />

      <DealNotesSection
        dealId={deal.id}
        dealStatus={deal.status}
        sponsorNotes={deal.sponsor_notes}
        isEditingNotes={isEditingNotes}
        notesDraft={notesDraft}
        updatingId={updatingId}
        onStartEdit={onStartEditNotes}
        onChangeDraft={onChangeNotesDraft}
        onCancelEdit={onCancelEditNotes}
        onSaveNotes={onSaveNotes}
      />
    </div>
  );
};

import React from 'react';
import { Edit3, Save } from 'lucide-react';
import type { SponsorshipDealStatus } from '../../../types/sponsorship';

interface DealNotesSectionProps {
  dealId: string;
  dealStatus: SponsorshipDealStatus;
  sponsorNotes?: string | null;
  isEditingNotes: boolean;
  notesDraft: string;
  updatingId: string | null;
  onStartEdit: (dealId: string, existingNotes: string) => void;
  onChangeDraft: (val: string) => void;
  onCancelEdit: () => void;
  onSaveNotes: (dealId: string, status: SponsorshipDealStatus) => void;
}

export const DealNotesSection: React.FC<DealNotesSectionProps> = ({
  dealId,
  dealStatus,
  sponsorNotes,
  isEditingNotes,
  notesDraft,
  updatingId,
  onStartEdit,
  onChangeDraft,
  onCancelEdit,
  onSaveNotes,
}) => (
  <div className="pt-2">
    <div className="flex items-center justify-between mb-1.5">
      <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
        Internal Sponsor Notes (Private)
      </span>
      {!isEditingNotes && (
        <button
          type="button"
          onClick={() => onStartEdit(dealId, sponsorNotes || '')}
          className="text-xs font-bold text-[#63474D] hover:underline flex items-center gap-1 cursor-pointer"
        >
          <Edit3 className="w-3 h-3" />
          <span>Edit Notes</span>
        </button>
      )}
    </div>

    {isEditingNotes ? (
      <div className="space-y-2">
        <textarea
          rows={2}
          value={notesDraft}
          onChange={(e) => onChangeDraft(e.target.value)}
          placeholder="Add private deal notes, agreements, next meeting date..."
          className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl focus:border-[#63474D] outline-none"
        />
        <div className="flex items-center gap-2 justify-end">
          <button
            type="button"
            onClick={onCancelEdit}
            className="px-3 py-1 text-xs text-gray-500 hover:text-gray-700 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={updatingId === dealId}
            onClick={() => onSaveNotes(dealId, dealStatus)}
            className="px-3 py-1 bg-[#63474D] text-white text-xs font-bold rounded-lg hover:bg-[#4E373C] flex items-center gap-1 cursor-pointer"
          >
            <Save className="w-3 h-3" />
            <span>Save</span>
          </button>
        </div>
      </div>
    ) : (
      <p className="text-xs text-gray-600 italic bg-gray-50 p-2.5 rounded-xl border border-gray-100">
        {sponsorNotes || 'No private notes added yet.'}
      </p>
    )}
  </div>
);

import React from 'react';
import { ChevronDown, ChevronUp, FileText } from 'lucide-react';
import type { IExhibitorBooth } from '../../../types/exhibitor';

interface BoothApplicationDetailsSectionProps {
  booth: IExhibitorBooth;
  isExpanded: boolean;
  onToggle: () => void;
}

export const BoothApplicationDetailsSection: React.FC<BoothApplicationDetailsSectionProps> = ({
  booth,
  isExpanded,
  onToggle,
}) => (
  <div className="pt-2 border-t border-gray-100">
    <button
      type="button"
      onClick={onToggle}
      className="flex items-center justify-between w-full text-left py-1 text-xs font-bold text-[#63474D] hover:text-[#2D1F23] cursor-pointer group"
    >
      <span className="flex items-center gap-1.5">
        <FileText className="w-3.5 h-3.5" />
        <span>Submitted Application Details</span>
        {booth.questionAnswers && Object.keys(booth.questionAnswers).length > 0 && (
          <span className="px-1.5 py-0.2 rounded-full bg-[#FAF7F5] border border-[#E8DDD7] text-[10px] text-gray-600 font-normal">
            {Object.keys(booth.questionAnswers).length} Q&A
          </span>
        )}
      </span>
      <span className="text-gray-400 group-hover:text-gray-600">
        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </span>
    </button>

    {isExpanded && (
      <div className="mt-3 p-4 bg-[#FAF7F5] rounded-2xl border border-[#E8DDD7] space-y-3.5 text-xs animate-fade-in">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 block">Contact Representative</span>
            <strong className="text-[#2D1F23] block">{booth.contactName || '—'}</strong>
            <span className="text-gray-500 text-[11px] block">{booth.contactEmail || ''}</span>
            {booth.contactPhone && <span className="text-gray-500 text-[11px] block">{booth.contactPhone}</span>}
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 block">
              {booth.isPaid !== false && booth.pricingMode !== 'free' ? 'Space & Pricing Tier' : 'Allocated Space'}
            </span>
            <strong className="text-[#2D1F23] block">{booth.spaceSqm} m² floor space</strong>
            {booth.isPaid !== false && booth.pricingMode !== 'free' ? (
              <span className="text-gray-500 text-[11px] block capitalize">Mode: {booth.pricingMode?.replace('_', ' ') || 'per sqm'}</span>
            ) : (
              <span className="text-emerald-700 text-[11px] font-semibold block">Complimentary Exhibition</span>
            )}
          </div>
        </div>

        <div>
          <span className="text-[10px] uppercase font-bold text-gray-400 block mb-0.5">Showcase Pitch</span>
          <p className="text-gray-700 bg-white p-2.5 rounded-xl border border-gray-100 whitespace-pre-wrap">
            {booth.showcaseDescription || <span className="italic text-gray-400">None provided</span>}
          </p>
        </div>

        <div>
          <span className="text-[10px] uppercase font-bold text-gray-400 block mb-0.5">Special Setup Requirements</span>
          <p className="text-gray-700 bg-white p-2.5 rounded-xl border border-gray-100 whitespace-pre-wrap">
            {booth.specialRequirements || <span className="italic text-gray-400">None requested</span>}
          </p>
        </div>

        <div className="space-y-2 pt-2 border-t border-gray-200/60">
          <span className="text-[10px] uppercase font-bold text-[#63474D] tracking-wider block">
            Custom Application Questions & Answers
          </span>
          {!booth.questionAnswers || Object.keys(booth.questionAnswers).length === 0 ? (
            <p className="text-gray-400 italic text-[11px]">No additional custom questions were required for this event.</p>
          ) : (
            <div className="space-y-2">
              {Object.entries(booth.questionAnswers).map(([key, val]) => {
                const displayVal = Array.isArray(val)
                  ? val.length > 0 ? val.join(', ') : 'None'
                  : typeof val === 'boolean'
                  ? val ? 'Yes' : 'No'
                  : val !== undefined && val !== null && String(val).trim() !== ''
                  ? String(val)
                  : '—';
                const readableKey = key.replace(/^sheeba_/, '').replace(/_/g, ' ');
                return (
                  <div key={key} className="bg-white p-2.5 rounded-xl border border-gray-100 text-xs space-y-0.5">
                    <span className="font-bold text-[#2D1F23] block text-[11px] capitalize">{readableKey}</span>
                    <p className="text-gray-700 whitespace-pre-wrap">{displayVal}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    )}
  </div>
);

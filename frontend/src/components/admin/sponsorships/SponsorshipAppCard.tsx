import React from 'react';
import { Eye } from 'lucide-react';

interface SponsorshipAppCardProps {
  app: any;
  onOpenDetail: (id: string) => void;
}

export const SponsorshipAppCard: React.FC<SponsorshipAppCardProps> = ({ app, onOpenDetail }) => {
  const isPending = app.status === 'PENDING';
  const isApproved = app.status === 'APPROVED';
  const isRejected = app.status === 'REJECTED';

  return (
    <div className="bg-white rounded-3xl border border-[#E8DDD7] hover:border-[#63474D]/40 p-5 shadow-2xs hover:shadow-sm transition-all duration-200 flex flex-col justify-between space-y-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#63474D] bg-[#63474D]/10 px-2.5 py-1 rounded-lg">
            {app.pitch?.category || 'Tech'} • {app.pitch?.eventType || 'Hackathon'}
          </span>
          <span
            className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
              isApproved
                ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                : isRejected
                ? 'bg-rose-50 text-rose-700 border-rose-300'
                : isPending
                ? 'bg-amber-50 text-amber-800 border-amber-300'
                : 'bg-stone-100 text-stone-700 border-stone-300'
            }`}
          >
            {app.status}
          </span>
        </div>

        <div>
          <h3 className="font-serif font-bold text-base text-[#2D1F23] line-clamp-1">{app.pitch?.eventTitle}</h3>
          <p className="text-[11px] text-gray-500 mt-0.5 flex items-center gap-1">
            <span>Organized by:</span>
            <strong className="text-gray-700 font-semibold truncate">{app.organizer?.organization || app.organizer?.name}</strong>
          </p>
        </div>

        <div className="bg-[#FAF7F5] border border-[#E8DDD7] rounded-2xl p-3 space-y-2 text-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white border border-[#E8DDD7] overflow-hidden shrink-0 flex items-center justify-center font-bold text-[#63474D] text-xs">
              {app.sponsor?.logo ? <img src={app.sponsor.logo} alt="" className="w-full h-full object-cover" /> : app.sponsor?.companyName?.[0] || 'S'}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-[#2D1F23] truncate">{app.sponsor?.companyName}</p>
              <p className="text-[11px] text-gray-500 truncate">{app.sponsor?.representative}</p>
            </div>
          </div>

          <div className="pt-2 border-t border-[#E8DDD7]/70 flex items-center justify-between text-[11px]">
            <span className="text-gray-500 font-medium">Selected Tier:</span>
            <span className="font-bold text-gray-900">{app.packageName || 'Standard'}</span>
          </div>

          <div className="flex items-center justify-between text-[11px]">
            <span className="text-gray-500 font-medium">Proposed Amount:</span>
            <span className="font-bold text-[#63474D]">{app.pledgedAmount?.toLocaleString()} {app.pitch?.currency || 'ETB'}</span>
          </div>
        </div>

        {app.proposalMessage && (
          <div className="text-xs text-gray-600 line-clamp-2 italic bg-stone-50/80 p-2.5 rounded-xl border border-stone-200/60">
            "{app.proposalMessage}"
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
        <span className="text-[10px] text-gray-400">{new Date(app.createdAt).toLocaleDateString()}</span>
        <button
          type="button"
          onClick={() => onOpenDetail(app.id)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#63474D] hover:bg-[#4A3238] text-white text-xs font-bold transition-colors cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>{isPending ? 'Review Proposal' : 'View Decision'}</span>
        </button>
      </div>
    </div>
  );
};

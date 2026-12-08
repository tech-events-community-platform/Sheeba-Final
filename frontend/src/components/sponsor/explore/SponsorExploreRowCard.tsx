import React from 'react';
import { Building2, ChevronRight, Trash2, Users } from 'lucide-react';
import type { ISponsorshipApplication } from '../../../types/sponsorship';

interface SponsorExploreRowCardProps {
  app: ISponsorshipApplication;
  isAdmin: boolean;
  onSelect: (id: string) => void;
  onTakeDown: (app: ISponsorshipApplication) => void;
}

export const SponsorExploreRowCard: React.FC<SponsorExploreRowCardProps> = ({
  app,
  isAdmin,
  onSelect,
  onTakeDown,
}) => (
  <div
    onClick={() => onSelect(app.id)}
    className="bg-white rounded-2xl border border-gray-200 shadow-2xs hover:border-[#63474D] hover:shadow-xs transition-all overflow-hidden flex flex-row items-stretch cursor-pointer group min-h-[128px]"
  >
    {/* Left Cover Image Container */}
    <div className="w-28 sm:w-36 shrink-0 overflow-hidden bg-stone-100 border-r border-gray-200/80 relative">
      <img
        src="/coming-soon.webp"
        loading="lazy"
        alt={app.event_title}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
      />
    </div>

    {/* Rest of the Row */}
    <div className="flex-1 px-3.5 sm:px-4 py-2.5 flex flex-col justify-between min-w-0">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="font-serif font-bold text-sm sm:text-base text-[#2D1F23] group-hover:text-[#63474D] transition-colors truncate">
            {app.event_title}
          </h3>
          <p className="text-[11px] text-[#756366] flex items-center gap-1.5 truncate">
            <Building2 className="w-3 h-3 text-[#AA767C] shrink-0" />
            <span>
              By{' '}
              <strong className="text-gray-800 font-semibold">
                {app.organizer_organization || app.organizer_name}
              </strong>
            </span>
            <span className="text-gray-300">•</span>
            <span className="text-gray-500 font-mono text-[10px] uppercase">{app.event_type}</span>
          </p>
        </div>

        <div className="text-right shrink-0 flex items-center gap-3">
          <div>
            <span className="text-[9px] uppercase font-bold text-gray-400 block leading-none">
              Goal
            </span>
            <span className="font-serif font-bold text-sm sm:text-base text-[#63474D]">
              {app.funding_goal.toLocaleString()} {app.currency}
            </span>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTakeDown(app);
              }}
              className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 transition-colors cursor-pointer"
              title="Admin: Take down pitch"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}

          <div className="hidden sm:flex items-center text-[#AA767C] group-hover:text-[#63474D] group-hover:translate-x-0.5 transition-all">
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Middle: Category Pill + Social Proof Badges + Description */}
      <div className="flex items-center gap-1.5 min-w-0 py-1">
        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-[#FFA686]/20 text-[#63474D] border border-[#FFA686]/30 shrink-0">
          {app.category}
        </span>
        {app.affiliations?.past_sponsors && app.affiliations.past_sponsors.length > 0 && (
          <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 text-amber-900 border border-amber-200 shrink-0 flex items-center gap-1">
            <img src="/sponsor-icon.webp" alt="Sponsor" className="w-3 h-3 object-contain shrink-0" />
            <span>Proven Backers</span>
          </span>
        )}
        {app.affiliations?.speakers && app.affiliations.speakers.length > 0 && (
          <span className="hidden sm:inline-flex px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-[#63474D]/10 text-[#63474D] border border-[#63474D]/20 shrink-0 items-center gap-1">
            <img src="/speaker-icon.webp" alt="Speaker" className="w-3 h-3 object-contain shrink-0" />
            <span>
              {app.affiliations.speakers.length} Speaker
              {app.affiliations.speakers.length > 1 ? 's' : ''}
            </span>
          </span>
        )}
        <p className="text-xs text-[#523e43] truncate font-normal">{app.description}</p>
      </div>

      {/* Bottom Bar */}
      <div className="flex items-center justify-between gap-x-3 text-[11px] text-[#756366] pt-1.5 border-t border-gray-100">
        <div className="flex items-center gap-x-3 gap-y-1 truncate">
          <span className="flex items-center gap-1 font-medium shrink-0">
            <img src="/calendar.webp" alt="Calendar" className="w-3 h-3 object-contain shrink-0" />
            <span>{app.expected_date}</span>
          </span>
          <span className="flex items-center gap-1 font-medium truncate max-w-[160px] sm:max-w-[220px]">
            <img src="/location.webp" alt="Location" className="w-3 h-3 object-contain shrink-0" />
            <span className="truncate">{app.location}</span>
          </span>
          <span className="hidden sm:flex items-center gap-1 font-medium shrink-0">
            <Users className="w-3 h-3 text-[#AA767C] shrink-0" />
            <span>{app.expected_attendees.toLocaleString()} guests</span>
          </span>
        </div>

        <div className="text-[#63474D] font-bold text-xs flex items-center gap-0.5 shrink-0 ml-auto group-hover:translate-x-0.5 transition-transform">
          <span>Details</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </div>
  </div>
);

import React from 'react';
import {
  Award,
  CheckCircle2,
  ChevronRight,
  Download,
  LayoutDashboard,
  Settings,
  Share2,
  ShieldCheck,
  Ticket,
} from 'lucide-react';

interface Props {
  eventName: string;
  attendeeName: string;
  jobTitle: string;
  passCode: string;
  badgeImageUrl?: string;
}

export const SimulatorDashboardPreview: React.FC<Props> = ({
  eventName,
  attendeeName,
  jobTitle,
  passCode,
  badgeImageUrl = '/badges/attended-badge.webp',
}) => (
  <div className="lg:col-span-8 w-full">
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#AA767C]/25 shadow-lg overflow-hidden flex flex-col sm:flex-row items-stretch">
      <div
        className="w-full sm:w-14 sm:min-w-[56px] bg-[#2D1F23] text-stone-300 flex sm:flex-col items-center justify-between sm:justify-start gap-4 p-3 sm:py-5 select-none shrink-0"
        title="Sidebar Minimized"
      >
        <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-[#FFA686]">
          <ChevronRight className="w-4 h-4" />
        </div>

        <div className="flex sm:flex-col items-center gap-3 sm:gap-4 sm:pt-2">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white/60">
            <LayoutDashboard className="w-4 h-4" />
          </div>
          <div className="w-7 h-7 rounded-lg bg-[#FFA686]/20 text-[#FFA686] flex items-center justify-center">
            <Award className="w-4 h-4" />
          </div>
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white/40">
            <Ticket className="w-4 h-4" />
          </div>
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hidden sm:flex">
            <Settings className="w-4 h-4" />
          </div>
        </div>
      </div>

      <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#63474D] bg-[#63474D]/10 px-2 py-0.5 rounded-full">
                {eventName}
              </span>
              <span className="text-[10px] text-gray-500 font-medium hidden sm:inline">
                Verified Attendee Space
              </span>
            </div>
            <h4 className="font-serif font-bold text-sm sm:text-base text-[#2D1F23] truncate mt-0.5">
              Attendee Badges &amp; Turnout Proof
            </h4>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="px-2.5 py-1 rounded-lg bg-stone-100 border border-gray-200 text-gray-700 text-[11px] font-bold flex items-center gap-1.5 opacity-80 cursor-not-allowed hover:bg-stone-100 transition-none"
              title="Export (Simulation preview)"
            >
              <Download className="w-3 h-3 text-[#63474D]" />
              <span>Export</span>
            </button>

            <button
              type="button"
              disabled
              aria-disabled="true"
              className="px-2.5 py-1 rounded-lg bg-stone-100 border border-gray-200 text-gray-700 text-[11px] font-bold flex items-center gap-1.5 opacity-80 cursor-not-allowed hover:bg-stone-100 transition-none"
              title="Share (Simulation preview)"
            >
              <Share2 className="w-3 h-3 text-[#63474D]" />
              <span>Share</span>
            </button>
          </div>
        </div>

        <div className="p-3 sm:p-4 rounded-xl bg-gradient-to-r from-stone-50 via-white to-stone-50/50 border border-[#AA767C]/20 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3.5 text-left w-full sm:w-auto">
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full overflow-hidden shrink-0 shadow-sm ring-2 ring-[#FFA686]/40">
              <img
                src={badgeImageUrl}
                alt="Attended Badge"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-serif font-bold text-sm sm:text-base text-[#2D1F23]">
                  Attended Badge
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  Verified Proof
                </span>
              </div>
              <p className="text-xs text-[#2D1F23] font-semibold truncate mt-0.5">
                {attendeeName || 'Sara Tesfaye'}{' '}
                <span className="text-gray-500 font-normal">
                  • {jobTitle || 'Founder & Lead Organizer'}
                </span>
              </p>
              <p className="text-[10px] text-[#756366] font-mono truncate mt-0.5">
                Credential ID: {passCode}-VERIFIED • Event: {eventName}
              </p>
            </div>
          </div>

          <div className="w-full sm:w-auto flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-2 sm:pt-0 border-gray-100 shrink-0">
            <span className="text-[9px] uppercase font-bold text-gray-400">Status</span>
            <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Sealed &amp; Claimed
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
);

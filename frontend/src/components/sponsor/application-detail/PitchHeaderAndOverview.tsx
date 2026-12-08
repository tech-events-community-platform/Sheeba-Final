import React from 'react';
import { Clock, ExternalLink } from 'lucide-react';
import type { ISponsorshipApplication } from '../../../types/sponsorship';

interface PitchHeaderAndOverviewProps {
  application: ISponsorshipApplication;
}

export const PitchHeaderAndOverview: React.FC<PitchHeaderAndOverviewProps> = ({ application }) => (
  <>
    <div className="flex flex-col md:flex-row items-start gap-6 sm:gap-8">
      <div className="w-full sm:w-64 h-44 sm:h-48 rounded-2xl overflow-hidden bg-stone-100 shadow-sm shrink-0">
        <img src="/coming-soon.webp" loading="lazy" alt={application.event_title} className="w-full h-full object-cover" />
      </div>

      <div className="flex-1 space-y-3 min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-500">
          <span>{application.event_type}</span><span>•</span>
          <span className="text-emerald-700">UPCOMING</span><span>•</span>
          <span className="text-[#63474D]">{application.category}</span>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#2D1F23] tracking-tight leading-tight">
          {application.event_title}
        </h1>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#594246] pt-1">
          <span className="flex items-center gap-1.5 font-medium">
            <img src="/calendar.webp" alt="Calendar" className="w-4 h-4 object-contain shrink-0" />
            <span>{application.expected_date}</span>
          </span>
          <span className="flex items-center gap-1.5 font-medium">
            <Clock className="w-4 h-4 text-[#AA767C] shrink-0" /><span>Full Day Session</span>
          </span>
          <span className="flex items-center gap-1.5 font-medium text-[#C44536]">
            <img src="/location.webp" alt="Location" className="w-4 h-4 object-contain shrink-0" />
            <span>{application.location}</span>
          </span>
        </div>

        <div className="flex items-center gap-8 sm:gap-14 pt-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-0.5">EXPECTED TURNOUT</span>
            <span className="font-serif font-extrabold text-2xl sm:text-3xl text-[#2D1F23]">{application.expected_attendees.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-0.5">FUNDING GOAL</span>
            <span className="font-serif font-extrabold text-2xl sm:text-3xl text-emerald-700">
              {application.funding_goal.toLocaleString()} <span className="text-xs font-sans font-bold text-gray-500">{application.currency}</span>
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-0.5">PACKAGES</span>
            <span className="font-serif font-extrabold text-2xl sm:text-3xl text-[#63474D]">{application.packages?.length || 0}</span>
          </div>
        </div>
      </div>
    </div>

    <div className="w-full h-1 bg-gray-300/80 rounded-full my-6" />

    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start py-4 border-b border-gray-200">
      <div className="md:col-span-4">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-[#2D1F23]">Event Concept &amp; Value Proposition</h2>
        <p className="text-xs text-gray-400 mt-0.5">Pitch details provided by the organizer</p>
      </div>
      <div className="md:col-span-8">
        <p className="text-sm sm:text-base text-[#3d2b2f] leading-relaxed whitespace-pre-line font-normal">{application.description}</p>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start py-4 border-b border-gray-200">
      <div className="md:col-span-4">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-[#2D1F23]">Target Demographics &amp; Audience Profile</h2>
        <p className="text-xs text-gray-400 mt-0.5">Audience reach and target participants</p>
      </div>
      <div className="md:col-span-8">
        <p className="text-sm sm:text-base text-[#3d2b2f] leading-relaxed font-normal">
          {application.target_audience || 'General public, community enthusiasts, and verified tech passholders.'}
        </p>
      </div>
    </div>

    {application.pitch_deck_url && (
      <div className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">Past Sheeba Event Reports / Proposal</h3>
          <p className="text-xs text-gray-500">Verified performance reports or proposal document</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {application.pitch_deck_url.split(',').map((u, i) => {
            const cleanUrl = u.trim();
            if (!cleanUrl) return null;
            const hasMultiple = application.pitch_deck_url!.includes(',');
            return (
              <a
                key={i}
                href={cleanUrl.startsWith('http') ? cleanUrl : `https://${cleanUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#63474D] text-white text-xs font-bold shadow-xs hover:bg-[#523a3f] transition-all"
              >
                <span>{hasMultiple ? `View Report #${i + 1}` : 'View Event Report'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            );
          })}
        </div>
      </div>
    )}
  </>
);

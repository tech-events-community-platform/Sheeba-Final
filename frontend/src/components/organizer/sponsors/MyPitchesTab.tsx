import React from 'react';
import { AlertCircle, ArrowRight, ExternalLink, HandCoins, PlusCircle, Trash2, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ISponsorshipApplication } from '../../../types/sponsorship';
import { formatSponsorLink, getPackageBadgeClasses } from './sponsorPitchConstants';

interface MyPitchesTabProps {
  fetchLoading: boolean;
  myApplications: ISponsorshipApplication[];
  onSwitchToCreate: () => void;
  onRequestDelete: (app: ISponsorshipApplication) => void;
}

export const MyPitchesTab: React.FC<MyPitchesTabProps> = ({
  fetchLoading, myApplications, onSwitchToCreate, onRequestDelete,
}) => (
  <div className="space-y-6">
    {fetchLoading ? (
      <div className="p-12 text-center text-gray-500 bg-white rounded-3xl border border-gray-100">
        <div className="animate-spin w-8 h-8 border-3 border-[#63474D] border-t-transparent rounded-full mx-auto mb-3" />
        <p className="text-sm font-medium">Loading your sponsorship pitches...</p>
      </div>
    ) : myApplications.length === 0 ? (
      <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-gray-300">
        <div className="w-14 h-14 rounded-2xl bg-[#63474D]/10 text-[#63474D] flex items-center justify-center mx-auto mb-4"><HandCoins className="w-7 h-7" /></div>
        <h3 className="text-lg font-bold text-gray-900">No event pitches yet</h3>
        <p className="text-sm text-gray-500 mt-1 max-w-md mx-auto">Submit details about your upcoming event idea to start receiving interest from corporate sponsors.</p>
        <button type="button" onClick={onSwitchToCreate} className="mt-5 px-5 py-2.5 rounded-xl bg-[#63474D] text-white text-xs font-bold hover:bg-[#4E373C] inline-flex items-center gap-2 cursor-pointer">
          <PlusCircle className="w-4 h-4" />Submit Your First Pitch
        </button>
      </div>
    ) : (
      <div className="divide-y-2 sm:divide-y-[3px] divide-gray-300">
        {myApplications.map((app) => (
          <div key={app.id} className="py-8 first:pt-2 last:pb-2 space-y-4">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#FFA686]/20 text-[#63474D] border border-[#FFA686]/30">{app.category}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-700">{app.event_type}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    app.is_taken_down ? 'bg-rose-100 text-rose-800 border border-rose-300' : app.status === 'FUNDED' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {app.is_taken_down ? 'TAKEN DOWN (CODE OF CONDUCT)' : app.status}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{app.event_title}</h3>
              </div>

              <div className="flex items-center gap-5 sm:gap-8 shrink-0">
                <div className="text-right">
                  <p className="text-xs text-gray-500 font-medium">Funding Goal</p>
                  <p className="text-lg sm:text-xl font-serif font-bold text-[#63474D]">{app.funding_goal.toLocaleString()} {app.currency}</p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Interested Sponsors</p>
                  <p className="text-lg font-bold text-gray-900">{app.interested_sponsors_count || 0}</p>
                </div>
                <button type="button" onClick={() => onRequestDelete(app)} className="p-2 text-gray-400 hover:text-red-600 rounded-xl hover:bg-red-50 cursor-pointer" title="Withdraw pitch">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 my-2 text-xs sm:text-sm text-gray-600">
              <div className="flex items-center gap-2"><img src="/calendar.webp" alt="Date" className="w-4 h-4 sm:w-5 sm:h-5 object-contain" /><span className="font-medium">{app.expected_date}</span></div>
              <div className="flex items-center gap-2"><img src="/location.webp" alt="Location" className="w-4 h-4 sm:w-5 sm:h-5 object-contain" /><span className="font-medium">{app.location}</span></div>
              <div className="flex items-center gap-2"><Users className="w-4 h-4 text-gray-500" /><span className="font-medium">{app.expected_attendees.toLocaleString()} Estimated Attendees</span></div>
            </div>

            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed max-w-4xl">"{app.description}"</p>

            {app.is_taken_down && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-1.5 max-w-4xl">
                <div className="flex items-center gap-1.5 font-bold text-rose-800"><AlertCircle className="w-4 h-4 text-rose-600 shrink-0" /><span>Administrative Moderation Notice: Pitch Taken Down</span></div>
                <p className="text-[11px] leading-relaxed text-rose-700">This sponsorship pitch was taken down by platform administration.</p>
                {app.takedown_reason && (
                  <div className="p-3 rounded-xl bg-white border border-rose-200 text-xs font-medium text-rose-950">
                    <strong className="text-rose-900 font-bold block mb-0.5">Code of Conduct / Takedown Reason:</strong>
                    <span className="whitespace-pre-wrap">{app.takedown_reason}</span>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-1.5 pt-1">
              <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Configured Packages:</p>
              <div className="flex flex-wrap gap-2">
                {app.packages?.map((p, i) => {
                  const badgeStyle = getPackageBadgeClasses(p.name);
                  return (
                    <div key={i} className={`px-3 py-1.5 rounded-xl text-xs flex items-center gap-2 ${badgeStyle.container}`}>
                      <span className={`font-semibold ${badgeStyle.nameText}`}>{p.name}:</span>
                      <span className={`font-bold ${badgeStyle.amountText}`}>{p.amount.toLocaleString()} {app.currency}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 pt-3">
              <div className="space-y-2.5">
                <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Track Record &amp; Associations:</p>
                {app.affiliations && (
                  app.affiliations.past_sponsors?.length || app.affiliations.partners?.length ||
                  app.affiliations.co_organizers?.length || app.affiliations.speakers?.length
                ) ? (
                  <div className="flex flex-col gap-2.5">
                    {app.affiliations.past_sponsors?.map((p, idx) => (
                      <div key={`ps-${idx}`} className="flex items-center gap-2.5 text-xs sm:text-sm text-gray-800">
                        <img src="/sponsor-icon.webp" alt="Sponsor" className="w-7 h-7 object-contain shrink-0" /><span className="font-semibold text-gray-900">{p.name}</span>
                        {p.website && <a href={formatSponsorLink(p.website)} target="_blank" rel="noopener noreferrer" className="text-[#63474D] hover:underline"><ExternalLink className="w-3.5 h-3.5" /></a>}
                      </div>
                    ))}
                    {app.affiliations.partners?.map((pt, idx) => (
                      <div key={`pt-${idx}`} className="flex items-center gap-2.5 text-xs sm:text-sm text-gray-800">
                        <img src="/partner-icon.webp" alt="Partner" className="w-7 h-7 object-contain shrink-0" /><span className="font-semibold text-gray-900">{pt.name}</span>
                        {pt.social && <a href={formatSponsorLink(pt.social)} target="_blank" rel="noopener noreferrer" className="text-[#63474D] hover:underline"><ExternalLink className="w-3.5 h-3.5" /></a>}
                      </div>
                    ))}
                    {app.affiliations.co_organizers?.map((c, idx) => (
                      <div key={`co-${idx}`} className="flex items-center gap-2.5 text-xs sm:text-sm text-gray-800">
                        <img src="/co-organizer-icon.webp" alt="Co-Organizer" className="w-7 h-7 object-contain shrink-0" /><span className="font-semibold text-gray-900">{c.name}</span>
                        {c.social && <a href={formatSponsorLink(c.social)} target="_blank" rel="noopener noreferrer" className="text-[#63474D] hover:underline"><ExternalLink className="w-3.5 h-3.5" /></a>}
                      </div>
                    ))}
                    {app.affiliations.speakers?.map((s, idx) => (
                      <div key={`spk-${idx}`} className="flex items-center gap-2.5 text-xs sm:text-sm text-gray-800">
                        <img src="/speaker-icon.webp" alt="Speaker" className="w-7 h-7 object-contain shrink-0" />
                        <span className="font-semibold text-gray-900">{s.name}</span>{s.role && <span className="text-gray-500 text-xs">({s.role})</span>}
                        {s.social && <a href={formatSponsorLink(s.social)} target="_blank" rel="noopener noreferrer" className="text-[#63474D] hover:underline"><ExternalLink className="w-3.5 h-3.5" /></a>}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 italic">No affiliations listed</p>
                )}
              </div>

              <div className="space-y-2.5">
                <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Direct Contact:</p>
                <div className="flex flex-col gap-2.5 text-xs sm:text-sm text-gray-700">
                  <span className="font-semibold text-gray-900">{app.contact_name}</span>
                  {app.contact_phone && <div className="flex items-center gap-2.5"><img src="/phone-icon.webp" alt="Phone" className="w-4 h-4 object-contain" /><a href={`tel:${app.contact_phone}`} className="hover:underline">{app.contact_phone}</a></div>}
                  {app.contact_email && <div className="flex items-center gap-2.5"><img src="/mail-icon.webp" alt="Email" className="w-4 h-4 object-contain" /><a href={`mailto:${app.contact_email}`} className="hover:underline">{app.contact_email}</a></div>}
                  {app.contact_telegram && <div className="flex items-center gap-2.5"><span className="text-base leading-none">💬</span><span>{app.contact_telegram}</span></div>}
                  <div className="pt-2">
                    <Link to="/organizer/events/create" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#63474D] hover:underline">
                      <span>Create Official Event Link</span><ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

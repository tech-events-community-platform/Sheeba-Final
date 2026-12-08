import React from 'react';
import { ExternalLink, X } from 'lucide-react';
import type { IEventCoOrganizer, IEventPastSponsor, IEventPartner, IEventSpeaker } from '../../../types/sponsorship';
import { formatSponsorLink } from './sponsorPitchConstants';

interface PitchAffiliationsEditorProps {
  affiliationsTab: 'past_sponsors' | 'partners' | 'co_organizers' | 'speakers';
  setAffiliationsTab: (t: 'past_sponsors' | 'partners' | 'co_organizers' | 'speakers') => void;
  pastSponsors: IEventPastSponsor[];
  pastSponsorDraft: { name: string; website: string };
  setPastSponsorDraft: (v: { name: string; website: string }) => void;
  onAddPastSponsor: () => void;
  onRemovePastSponsor: (idx: number) => void;
  partners: IEventPartner[];
  partnerDraft: { name: string; social: string };
  setPartnerDraft: (v: { name: string; social: string }) => void;
  onAddPartner: () => void;
  onRemovePartner: (idx: number) => void;
  coOrganizers: IEventCoOrganizer[];
  coOrganizerDraft: { name: string; social: string };
  setCoOrganizerDraft: (v: { name: string; social: string }) => void;
  onAddCoOrganizer: () => void;
  onRemoveCoOrganizer: (idx: number) => void;
  speakers: IEventSpeaker[];
  speakerDraft: { name: string; role: string; social: string };
  setSpeakerDraft: (v: { name: string; role: string; social: string }) => void;
  onAddSpeaker: () => void;
  onRemoveSpeaker: (idx: number) => void;
}

export const PitchAffiliationsEditor: React.FC<PitchAffiliationsEditorProps> = ({
  affiliationsTab, setAffiliationsTab, pastSponsors, pastSponsorDraft, setPastSponsorDraft, onAddPastSponsor, onRemovePastSponsor,
  partners, partnerDraft, setPartnerDraft, onAddPartner, onRemovePartner, coOrganizers, coOrganizerDraft, setCoOrganizerDraft,
  onAddCoOrganizer, onRemoveCoOrganizer, speakers, speakerDraft, setSpeakerDraft, onAddSpeaker, onRemoveSpeaker,
}) => {
  const tabs = [
    { id: 'past_sponsors' as const, label: 'Past Sponsors', icon: '/sponsor-icon.webp', count: pastSponsors.length },
    { id: 'partners' as const, label: 'Partners', icon: '/partner-icon.webp', count: partners.length },
    { id: 'co_organizers' as const, label: 'Co-Organizers', icon: '/co-organizer-icon.webp', count: coOrganizers.length },
    { id: 'speakers' as const, label: 'Speakers', icon: '/speaker-icon.webp', count: speakers.length },
  ];

  const handleEnter = (e: React.KeyboardEvent, fn: () => void) => {
    if (e.key === 'Enter') { e.preventDefault(); fn(); }
  };

  return (
    <div className="md:col-span-2 pt-5 border-t border-gray-100 space-y-4">
      <div>
        <label className="block text-xs sm:text-sm font-bold text-gray-900">
          Past Sponsors, Partners, Co-Organizers, and Speakers on your previous events
        </label>
        <p className="text-[11px] sm:text-xs text-gray-500 mt-1">
          Showcase previous sponsors, partners, co-organizers, and notable speakers to demonstrate track record and credibility.
        </p>
      </div>

      <div className="bg-[#FAF8F5] p-2 rounded-2xl border border-stone-200 flex items-center gap-2 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setAffiliationsTab(tab.id)}
            className={`flex-1 min-w-[170px] py-3 px-4 rounded-xl text-xs sm:text-[13px] font-bold transition-all flex items-center justify-center gap-2.5 cursor-pointer ${
              affiliationsTab === tab.id ? 'bg-white text-[#63474D] shadow-xs border border-stone-200/90' : 'text-stone-600 hover:text-stone-900 hover:bg-white/50'
            }`}
          >
            <img src={tab.icon} alt={tab.label} className="w-12 h-12 sm:w-14 sm:h-14 object-contain shrink-0" />
            <span>{tab.label}</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${affiliationsTab === tab.id ? 'bg-[#63474D]/10 text-[#63474D]' : 'bg-stone-200/70 text-stone-600'}`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      <div className="bg-stone-50/70 rounded-2xl p-4 border border-stone-200/80 space-y-3">
        {affiliationsTab === 'past_sponsors' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-6"><input type="text" placeholder="Past Sponsor Brand Name (e.g. Telebirr, Safaricom)" value={pastSponsorDraft.name} onChange={(e) => setPastSponsorDraft({ ...pastSponsorDraft, name: e.target.value })} onKeyDown={(e) => handleEnter(e, onAddPastSponsor)} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm" /></div>
              <div className="sm:col-span-5"><input type="text" placeholder="Brand Website / Social URL" value={pastSponsorDraft.website} onChange={(e) => setPastSponsorDraft({ ...pastSponsorDraft, website: e.target.value })} onKeyDown={(e) => handleEnter(e, onAddPastSponsor)} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm" /></div>
              <div className="sm:col-span-1"><button type="button" onClick={onAddPastSponsor} disabled={!pastSponsorDraft.name.trim()} className="w-full h-full min-h-[38px] px-3 rounded-xl bg-[#63474D] text-white disabled:opacity-40 text-xs font-bold cursor-pointer">Add +</button></div>
            </div>
            {pastSponsors.length === 0 ? <p className="text-xs text-stone-500 italic pt-1">No past sponsors added yet.</p> : (
              <div className="flex flex-wrap gap-2 pt-1">
                {pastSponsors.map((ps, idx) => (
                  <div key={idx} className="bg-amber-50/70 border border-amber-200/80 rounded-xl px-3 py-1.5 flex items-center gap-2 text-xs">
                    <img src="/sponsor-icon.webp" alt="Sponsor" className="w-4 h-4 object-contain shrink-0" /><span className="font-semibold text-gray-900">{ps.name}</span>
                    {ps.website && <a href={formatSponsorLink(ps.website)} target="_blank" rel="noopener noreferrer" className="text-[#63474D] hover:underline"><ExternalLink className="w-3 h-3" /></a>}
                    <button type="button" onClick={() => onRemovePastSponsor(idx)} className="text-gray-400 hover:text-red-500 ml-1 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {affiliationsTab === 'partners' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-6"><input type="text" placeholder="Partner Organization Name (e.g. ALX Ethiopia)" value={partnerDraft.name} onChange={(e) => setPartnerDraft({ ...partnerDraft, name: e.target.value })} onKeyDown={(e) => handleEnter(e, onAddPartner)} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm" /></div>
              <div className="sm:col-span-5"><input type="text" placeholder="Partner Website / Social Link" value={partnerDraft.social} onChange={(e) => setPartnerDraft({ ...partnerDraft, social: e.target.value })} onKeyDown={(e) => handleEnter(e, onAddPartner)} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm" /></div>
              <div className="sm:col-span-1"><button type="button" onClick={onAddPartner} disabled={!partnerDraft.name.trim()} className="w-full h-full min-h-[38px] px-3 rounded-xl bg-[#63474D] text-white disabled:opacity-40 text-xs font-bold cursor-pointer">Add +</button></div>
            </div>
            {partners.length === 0 ? <p className="text-xs text-stone-500 italic pt-1">No strategic partners added yet.</p> : (
              <div className="flex flex-wrap gap-2 pt-1">
                {partners.map((pt, idx) => (
                  <div key={idx} className="bg-white border border-stone-200 rounded-xl px-3 py-1.5 flex items-center gap-2 text-xs">
                    <img src="/partner-icon.webp" alt="Partner" className="w-4 h-4 object-contain shrink-0" /><span className="font-semibold text-gray-900">{pt.name}</span>
                    {pt.social && <a href={formatSponsorLink(pt.social)} target="_blank" rel="noopener noreferrer" className="text-[#63474D] hover:underline"><ExternalLink className="w-3 h-3" /></a>}
                    <button type="button" onClick={() => onRemovePartner(idx)} className="text-gray-400 hover:text-red-500 ml-1 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {affiliationsTab === 'co_organizers' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-6"><input type="text" placeholder="Co-Organizer Name (e.g. GDG Addis)" value={coOrganizerDraft.name} onChange={(e) => setCoOrganizerDraft({ ...coOrganizerDraft, name: e.target.value })} onKeyDown={(e) => handleEnter(e, onAddCoOrganizer)} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm" /></div>
              <div className="sm:col-span-5"><input type="text" placeholder="Social / Website / Telegram Link" value={coOrganizerDraft.social} onChange={(e) => setCoOrganizerDraft({ ...coOrganizerDraft, social: e.target.value })} onKeyDown={(e) => handleEnter(e, onAddCoOrganizer)} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm" /></div>
              <div className="sm:col-span-1"><button type="button" onClick={onAddCoOrganizer} disabled={!coOrganizerDraft.name.trim()} className="w-full h-full min-h-[38px] px-3 rounded-xl bg-[#63474D] text-white disabled:opacity-40 text-xs font-bold cursor-pointer">Add +</button></div>
            </div>
            {coOrganizers.length === 0 ? <p className="text-xs text-stone-500 italic pt-1">No co-organizers added yet.</p> : (
              <div className="flex flex-wrap gap-2 pt-1">
                {coOrganizers.map((co, idx) => (
                  <div key={idx} className="bg-white border border-stone-200 rounded-xl px-3 py-1.5 flex items-center gap-2 text-xs">
                    <img src="/co-organizer-icon.webp" alt="Co-Organizer" className="w-4 h-4 object-contain shrink-0" /><span className="font-semibold text-gray-900">{co.name}</span>
                    {co.social && <a href={formatSponsorLink(co.social)} target="_blank" rel="noopener noreferrer" className="text-[#63474D] hover:underline"><ExternalLink className="w-3 h-3" /></a>}
                    <button type="button" onClick={() => onRemoveCoOrganizer(idx)} className="text-gray-400 hover:text-red-500 ml-1 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {affiliationsTab === 'speakers' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-4"><input type="text" placeholder="Speaker Full Name" value={speakerDraft.name} onChange={(e) => setSpeakerDraft({ ...speakerDraft, name: e.target.value })} onKeyDown={(e) => handleEnter(e, onAddSpeaker)} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm" /></div>
              <div className="sm:col-span-4"><input type="text" placeholder="Role / Bio" value={speakerDraft.role} onChange={(e) => setSpeakerDraft({ ...speakerDraft, role: e.target.value })} onKeyDown={(e) => handleEnter(e, onAddSpeaker)} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm" /></div>
              <div className="sm:col-span-3"><input type="text" placeholder="Social / Profile URL" value={speakerDraft.social} onChange={(e) => setSpeakerDraft({ ...speakerDraft, social: e.target.value })} onKeyDown={(e) => handleEnter(e, onAddSpeaker)} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm" /></div>
              <div className="sm:col-span-1"><button type="button" onClick={onAddSpeaker} disabled={!speakerDraft.name.trim()} className="w-full h-full min-h-[38px] px-3 rounded-xl bg-[#63474D] text-white disabled:opacity-40 text-xs font-bold cursor-pointer">Add +</button></div>
            </div>
            {speakers.length === 0 ? <p className="text-xs text-stone-500 italic pt-1">No speakers added yet.</p> : (
              <div className="flex flex-wrap gap-2 pt-1">
                {speakers.map((spk, idx) => (
                  <div key={idx} className="bg-white border border-stone-200 rounded-xl px-3 py-1.5 flex items-center gap-2 text-xs">
                    <img src="/speaker-icon.webp" alt="Speaker" className="w-4 h-4 object-contain shrink-0" />
                    <div><span className="font-semibold text-gray-900">{spk.name}</span>{spk.role && <span className="text-gray-500 text-[11px] ml-1.5">({spk.role})</span>}</div>
                    {spk.social && <a href={formatSponsorLink(spk.social)} target="_blank" rel="noopener noreferrer" className="text-[#63474D] hover:underline"><ExternalLink className="w-3 h-3" /></a>}
                    <button type="button" onClick={() => onRemoveSpeaker(idx)} className="text-gray-400 hover:text-red-500 ml-1 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

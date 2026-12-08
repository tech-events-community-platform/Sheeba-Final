import React from 'react';
import { CheckCircle2, PlusCircle, Send, Target, Trash2, Users } from 'lucide-react';
import type { IEventCoOrganizer, IEventPastSponsor, IEventPartner, IEventSpeaker, ISponsorshipPackage } from '../../../types/sponsorship';
import { CATEGORIES, EVENT_TYPES } from './sponsorPitchConstants';
import { PitchAffiliationsEditor } from './PitchAffiliationsEditor';
import { PitchPackagesEditor } from './PitchPackagesEditor';
import { PitchContactSocialsEditor } from './PitchContactSocialsEditor';

export interface PitchCreateFormProps {
  loading: boolean;
  formData: {
    event_title: string; category: string; expected_date: string; location: string;
    expected_attendees: number; target_audience: string; funding_goal: number; currency: string;
    description: string; contact_name: string; contact_phone: string; contact_email: string; contact_telegram: string;
  };
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  selectedEventType: string;
  setSelectedEventType: (v: string) => void;
  customEventType: string;
  setCustomEventType: (v: string) => void;
  reportUrls: string[];
  showMaxReportsMsg: boolean;
  onAddReportUrl: () => void;
  onRemoveReportUrl: (i: number) => void;
  onReportUrlChange: (i: number, val: string) => void;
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
  packages: ISponsorshipPackage[];
  onAddPackage: () => void;
  onRemovePackage: (idx: number) => void;
  onChangePackage: (idx: number, field: keyof ISponsorshipPackage, value: any) => void;
  socials: { platform: string; url: string }[];
  isAddSocialOpen: boolean;
  setIsAddSocialOpen: (v: boolean) => void;
  isPlatformAdded: (id: string) => boolean;
  onSelectPlatformToAdd: (id: string) => void;
  onRemoveSocial: (idx: number) => void;
  onSocialChange: (idx: number, field: 'platform' | 'url', val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const PitchCreateForm: React.FC<PitchCreateFormProps> = (props) => {
  const { formData, setFormData, selectedEventType, setSelectedEventType, customEventType, setCustomEventType } = props;

  return (
    <form onSubmit={props.onSubmit} className="space-y-6">
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#AA767C]/15 shadow-xl shadow-stone-900/10 space-y-6">
        <div className="border-b border-gray-100 pb-4">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 flex items-center gap-3">
            <img src="/upcoming-details-icon.webp" alt="Upcoming Event Details" className="w-10 h-10 object-contain shrink-0" />
            <span>1. Upcoming Event Details</span>
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">Tell sponsors what event you plan to host. You don't need to have created the event yet!</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">Upcoming Event Title *</label>
            <input type="text" required placeholder="e.g. Addis AI & Cloud Summit 2026" value={formData.event_title} onChange={(e) => setFormData({ ...formData, event_title: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">Event Format / Type *</label>
            <select value={selectedEventType} onChange={(e) => setSelectedEventType(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm bg-white">
              {EVENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            {selectedEventType === 'Other' && (
              <input type="text" required placeholder="Specify your event format / type" value={customEventType} onChange={(e) => setCustomEventType(e.target.value)} className="mt-2 w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white" />
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">Industry Category *</label>
            <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm bg-white">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 flex items-center gap-1.5">
              <img src="/calendar.webp" alt="Date" className="w-3.5 h-3.5 object-contain shrink-0" />Expected Date or Month *
            </label>
            <input type="text" required placeholder="e.g. November 2026 or Nov 14-16, 2026" value={formData.expected_date} onChange={(e) => setFormData({ ...formData, expected_date: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 flex items-center gap-1.5">
              <img src="/location.webp" alt="Location" className="w-3.5 h-3.5 object-contain shrink-0" />Planned Location / City *
            </label>
            <input type="text" required placeholder="e.g. Millennium Hall, Addis Ababa" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-gray-400" />Expected Turnout (Attendees) *
            </label>
            <input
              type="number" min="1" required placeholder="e.g. 250" value={formData.expected_attendees || ''}
              onChange={(e) => {
                const val = e.target.value;
                setFormData({ ...formData, expected_attendees: val === '' ? ('' as any) : Number(val) });
              }}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-gray-400" />Target Audience / Demographics *
            </label>
            <input type="text" required placeholder="e.g. Software engineers, FinTech founders" value={formData.target_audience} onChange={(e) => setFormData({ ...formData, target_audience: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">Pitch &amp; Concept Overview *</label>
            <textarea rows={5} required placeholder="Describe your event objective and sponsor value..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm" />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">Past Sheeba Event Report (PDF)</label>
              <button type="button" onClick={props.onAddReportUrl} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#63474D]/10 hover:bg-[#63474D]/20 text-[#63474D] text-xs font-bold cursor-pointer">
                <PlusCircle className="w-3.5 h-3.5" /><span>Add +</span>
              </button>
            </div>
            <p className="text-xs text-gray-500">Add your Sheeba report of a successful event. Paste the Google Drive URL of your verified PDF report:</p>
            <div className="space-y-2.5 pt-1">
              {props.reportUrls.map((url, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input type="url" placeholder={idx === 0 ? 'Google Drive URL for Report #1' : 'Google Drive URL for Report #2'} value={url} onChange={(e) => props.onReportUrlChange(idx, e.target.value)} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm" />
                  {props.reportUrls.length > 1 && (
                    <button type="button" onClick={() => props.onRemoveReportUrl(idx)} className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 cursor-pointer shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {props.showMaxReportsMsg && <p className="text-xs font-semibold text-red-600 mt-1">You can only put maximum 2 reports for sponsorships</p>}
          </div>

          <PitchAffiliationsEditor
            affiliationsTab={props.affiliationsTab} setAffiliationsTab={props.setAffiliationsTab}
            pastSponsors={props.pastSponsors} pastSponsorDraft={props.pastSponsorDraft} setPastSponsorDraft={props.setPastSponsorDraft}
            onAddPastSponsor={props.onAddPastSponsor} onRemovePastSponsor={props.onRemovePastSponsor}
            partners={props.partners} partnerDraft={props.partnerDraft} setPartnerDraft={props.setPartnerDraft}
            onAddPartner={props.onAddPartner} onRemovePartner={props.onRemovePartner}
            coOrganizers={props.coOrganizers} coOrganizerDraft={props.coOrganizerDraft} setCoOrganizerDraft={props.setCoOrganizerDraft}
            onAddCoOrganizer={props.onAddCoOrganizer} onRemoveCoOrganizer={props.onRemoveCoOrganizer}
            speakers={props.speakers} speakerDraft={props.speakerDraft} setSpeakerDraft={props.setSpeakerDraft}
            onAddSpeaker={props.onAddSpeaker} onRemoveSpeaker={props.onRemoveSpeaker}
          />
        </div>
      </div>

      <PitchPackagesEditor
        fundingGoal={formData.funding_goal} currency={formData.currency} packages={props.packages}
        onChangeFundingGoal={(funding_goal) => setFormData({ ...formData, funding_goal })}
        onChangeCurrency={(currency) => setFormData({ ...formData, currency })}
        onAddPackage={props.onAddPackage} onRemovePackage={props.onRemovePackage} onChangePackage={props.onChangePackage}
      />

      <PitchContactSocialsEditor
        contactName={formData.contact_name} contactPhone={formData.contact_phone}
        contactEmail={formData.contact_email} contactTelegram={formData.contact_telegram}
        onChangeField={(field, val) => setFormData({ ...formData, [field]: val })}
        socials={props.socials} isAddSocialOpen={props.isAddSocialOpen} setIsAddSocialOpen={props.setIsAddSocialOpen}
        isPlatformAdded={props.isPlatformAdded} onSelectPlatformToAdd={props.onSelectPlatformToAdd}
        onRemoveSocial={props.onRemoveSocial} onSocialChange={props.onSocialChange}
      />

      <div className="flex flex-col items-center justify-center text-center pt-4 pb-2 space-y-2.5">
        <button type="submit" disabled={props.loading} className="px-9 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base shadow-lg transition-all flex items-center gap-2.5 cursor-pointer disabled:opacity-50">
          <Send className="w-4 h-4" />
          <span>{props.loading ? 'Publishing Pitch...' : 'Publish Pitch to Sponsors'}</span>
        </button>
        <div className="flex items-center justify-center gap-1.5 text-xs text-gray-500 font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Visible instantly on verified sponsors' Explore feed.</span>
        </div>
      </div>
    </form>
  );
};

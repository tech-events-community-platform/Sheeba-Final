import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Building2, CheckCircle2, HandCoins, PlusCircle, RefreshCw } from 'lucide-react';
import type { ISponsorshipPackage } from '../../types/sponsorship';
import { MyPitchesTab } from '../../components/organizer/sponsors/MyPitchesTab';
import { MySponsorsPipelineTab } from '../../components/organizer/sponsors/MySponsorsPipelineTab';
import { PitchCreateForm } from '../../components/organizer/sponsors/PitchCreateForm';
import { WithdrawPitchModal } from '../../components/organizer/sponsors/SponsorPitchModals';
import { useApplyToSponsors } from '../../components/organizer/sponsors/useApplyToSponsors';

export const ApplyToSponsorsPage: React.FC = () => {
  const s = useApplyToSponsors();
  const [drawerSponsorId, setDrawerSponsorId] = useState<string | null>(null);
  void drawerSponsorId;

  const filteredSponsors = s.sponsorsList.filter((item) => {
    const matchesStatus = item.deal_status === s.statusFilter;
    const matchesApp = s.appFilter === 'ALL' || item.application_id === s.appFilter;
    const q = s.sponsorSearch.toLowerCase().trim();
    const matchesSearch = !q || item.sponsor.name.toLowerCase().includes(q)
      || (item.sponsor.representative_name && item.sponsor.representative_name.toLowerCase().includes(q))
      || (item.sponsor.email && item.sponsor.email.toLowerCase().includes(q))
      || item.application.event_title.toLowerCase().includes(q);
    return matchesStatus && matchesApp && matchesSearch;
  });

  const handleAddReportUrl = () => {
    if (s.reportUrls.length >= 2) { s.setShowMaxReportsMsg(true); return; }
    s.setReportUrls((prev) => [...prev, '']);
  };
  const handleRemoveReportUrl = (i: number) => {
    s.setShowMaxReportsMsg(false);
    s.setReportUrls((prev) => (prev.length > 1 ? prev.filter((_, idx) => idx !== i) : ['']));
  };
  const handleReportUrlChange = (i: number, val: string) => s.setReportUrls((prev) => prev.map((u, idx) => (idx === i ? val : u)));

  const isPlatformAdded = (id: string) => s.socials.some((item) => {
    const p = item.platform.toLowerCase();
    return id.toLowerCase() === 'x' ? (p === 'x' || p.includes('twitter')) : p.includes(id.toLowerCase());
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-gradient-to-r from-[#63474D] via-[#755259] to-[#8C6067] rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-6 w-64 h-64 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-white tracking-tight">Sponsors & Event Funding Hub</h1>
          <p className="text-white/80 text-sm sm:text-base mt-2 max-w-2xl leading-relaxed">
            Review verified corporate sponsor interest across your upcoming events, formalize deals, and pitch your uncreated ideas to secure backing.
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-6">
            <button onClick={() => s.setActiveTab('create')} className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center gap-2 cursor-pointer ${s.activeTab === 'create' ? 'bg-white text-[#63474D] shadow-md' : 'bg-white/10 hover:bg-white/20 text-white'}`}>
              <PlusCircle className="w-4 h-4" /><span>Submit New Pitch</span>
            </button>
            <button onClick={() => s.setActiveTab('my-pitches')} className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center gap-2 cursor-pointer ${s.activeTab === 'my-pitches' ? 'bg-white text-[#63474D] shadow-md' : 'bg-white/10 hover:bg-white/20 text-white'}`}>
              <HandCoins className="w-4 h-4" /><span>My Published Pitches ({s.myApplications.length})</span>
            </button>
            <button onClick={() => s.setActiveTab('my-sponsors')} className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center gap-2 cursor-pointer ${s.activeTab === 'my-sponsors' ? 'bg-white text-[#63474D] shadow-md' : 'bg-white/10 hover:bg-white/20 text-white'}`}>
              <Building2 className="w-4 h-4" /><span>My Sponsors ({s.sponsorsList.length})</span>
            </button>
            <button type="button" onClick={() => { s.loadMyApplications(); s.loadMySponsors(); }} title="Refresh pitches and sponsors" className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer flex items-center justify-center shrink-0">
              <RefreshCw className={`w-4 h-4 ${(s.fetchLoading || s.sponsorsLoading) ? 'animate-spin' : ''}`} />
            </button>
            <Link to="/organizer/events/create" className="ml-auto text-xs font-semibold text-white/90 hover:text-white flex items-center gap-1.5 underline underline-offset-4 decoration-[#FFA686]">
              <span>Ready with funds? Create Event</span><ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {s.successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-start gap-3 shadow-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" /><div className="text-sm font-medium">{s.successMessage}</div>
        </div>
      )}
      {s.errorMessage && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl flex items-start gap-3 shadow-xs">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" /><div className="text-sm font-medium">{s.errorMessage}</div>
        </div>
      )}

      {s.activeTab === 'my-sponsors' && (
        <MySponsorsPipelineTab
          sponsorsList={s.sponsorsList} filteredSponsors={filteredSponsors} myApplications={s.myApplications} sponsorsLoading={s.sponsorsLoading}
          statusFilter={s.statusFilter} setStatusFilter={s.setStatusFilter} appFilter={s.appFilter} setAppFilter={s.setAppFilter}
          sponsorSearch={s.sponsorSearch} setSponsorSearch={s.setSponsorSearch} actionLoadingDealId={s.actionLoadingDealId}
          selectedSponsorId={s.selectedSponsorId} selectedDealItem={s.selectedDealItem} isDrawerOpen={s.isDrawerOpen}
          onCloseDrawer={() => { s.setIsDrawerOpen(false); s.setSelectedSponsorId(null); s.setSelectedDealItem(null); }}
          onOpenSponsorProfile={(item) => { s.setSelectedSponsorId(item.sponsor.id); s.setSelectedDealItem(item); s.setIsDrawerOpen(true); setDrawerSponsorId(item.sponsor.id); }}
          onAcceptDeal={s.handleAcceptDeal} onRejectDeal={s.handleRejectDeal} onToggleSharing={s.handleToggleSharing}
          onSwitchTab={(t) => s.setActiveTab(t)}
        />
      )}

      {s.activeTab === 'create' && (
        <PitchCreateForm
          loading={s.loading} formData={s.formData} setFormData={s.setFormData} selectedEventType={s.selectedEventType} setSelectedEventType={s.setSelectedEventType}
          customEventType={s.customEventType} setCustomEventType={s.setCustomEventType} reportUrls={s.reportUrls} showMaxReportsMsg={s.showMaxReportsMsg}
          onAddReportUrl={handleAddReportUrl} onRemoveReportUrl={handleRemoveReportUrl} onReportUrlChange={handleReportUrlChange}
          affiliationsTab={s.affiliationsTab} setAffiliationsTab={s.setAffiliationsTab}
          pastSponsors={s.pastSponsors} pastSponsorDraft={s.pastSponsorDraft} setPastSponsorDraft={s.setPastSponsorDraft}
          onAddPastSponsor={() => { if (!s.pastSponsorDraft.name.trim()) return; s.setPastSponsors((p) => [...p, { name: s.pastSponsorDraft.name.trim(), website: s.pastSponsorDraft.website.trim() || undefined }]); s.setPastSponsorDraft({ name: '', website: '' }); }}
          onRemovePastSponsor={(idx) => s.setPastSponsors((p) => p.filter((_, i) => i !== idx))}
          partners={s.partners} partnerDraft={s.partnerDraft} setPartnerDraft={s.setPartnerDraft}
          onAddPartner={() => { if (!s.partnerDraft.name.trim()) return; s.setPartners((p) => [...p, { name: s.partnerDraft.name.trim(), social: s.partnerDraft.social.trim() || undefined }]); s.setPartnerDraft({ name: '', social: '' }); }}
          onRemovePartner={(idx) => s.setPartners((p) => p.filter((_, i) => i !== idx))}
          coOrganizers={s.coOrganizers} coOrganizerDraft={s.coOrganizerDraft} setCoOrganizerDraft={s.setCoOrganizerDraft}
          onAddCoOrganizer={() => { if (!s.coOrganizerDraft.name.trim()) return; s.setCoOrganizers((p) => [...p, { name: s.coOrganizerDraft.name.trim(), social: s.coOrganizerDraft.social.trim() || undefined }]); s.setCoOrganizerDraft({ name: '', social: '' }); }}
          onRemoveCoOrganizer={(idx) => s.setCoOrganizers((p) => p.filter((_, i) => i !== idx))}
          speakers={s.speakers} speakerDraft={s.speakerDraft} setSpeakerDraft={s.setSpeakerDraft}
          onAddSpeaker={() => { if (!s.speakerDraft.name.trim()) return; s.setSpeakers((p) => [...p, { name: s.speakerDraft.name.trim(), role: s.speakerDraft.role.trim() || undefined, social: s.speakerDraft.social.trim() || undefined }]); s.setSpeakerDraft({ name: '', role: '', social: '' }); }}
          onRemoveSpeaker={(idx) => s.setSpeakers((p) => p.filter((_, i) => i !== idx))}
          packages={s.packages}
          onAddPackage={() => s.setPackages((p) => [...p, { name: 'Custom Tier', amount: 10000, perks: 'Custom branding and mentions' }])}
          onRemovePackage={(idx) => s.setPackages((p) => p.filter((_, i) => i !== idx))}
          onChangePackage={(idx, field, val) => s.setPackages((p) => p.map((pkg, i) => (i === idx ? { ...pkg, [field]: val } : pkg) as ISponsorshipPackage))}
          socials={s.socials} isAddSocialOpen={s.isAddSocialOpen} setIsAddSocialOpen={s.setIsAddSocialOpen} isPlatformAdded={isPlatformAdded}
          onSelectPlatformToAdd={(id) => { s.setSocials((p) => [...p, { platform: id, url: '' }]); s.setIsAddSocialOpen(false); }}
          onRemoveSocial={(idx) => s.setSocials((p) => p.filter((_, i) => i !== idx))}
          onSocialChange={(idx, field, val) => s.setSocials((p) => p.map((item, i) => (i === idx ? { ...item, [field]: val } : item)))}
          onSubmit={s.handleSubmit}
        />
      )}

      {s.activeTab === 'my-pitches' && (
        <MyPitchesTab fetchLoading={s.fetchLoading} myApplications={s.myApplications} onSwitchToCreate={() => s.setActiveTab('create')} onRequestDelete={s.setPitchToDelete} />
      )}

      <WithdrawPitchModal pitch={s.pitchToDelete} isDeleting={s.isDeletingPitch} onCancel={() => s.setPitchToDelete(null)} onConfirm={s.confirmDeletePitch} />
    </div>
  );
};

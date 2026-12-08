import { useEffect, useState } from 'react';
import { api } from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import type {
  IApplicationAffiliations, IEventCoOrganizer, IEventPastSponsor, IEventPartner,
  IEventSpeaker, ISponsorshipApplication, ISponsorshipPackage, ISponsorRelationshipItem,
} from '../../../types/sponsorship';
import { applyToSponsorsFormSchema, validateForm } from '../../../schemas';

const DEFAULT_PACKAGES: ISponsorshipPackage[] = [
  { name: 'Title / Headline Sponsor', amount: 30000, perks: 'Keynote speaking slot, prime booth space, logo on all event banners and badges, 10 VIP passes' },
  { name: 'Gold Partner', amount: 15000, perks: 'Standard exhibition booth, logo on attendee badges, 5 VIP passes, social media mentions' },
  { name: 'Community Supporter', amount: 5000, perks: 'Logo on digital backdrop, 2 passes, mention during opening remarks' },
];

export function useApplyToSponsors() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'create' | 'my-pitches' | 'my-sponsors'>('create');
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [myApplications, setMyApplications] = useState<ISponsorshipApplication[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pitchToDelete, setPitchToDelete] = useState<ISponsorshipApplication | null>(null);
  const [isDeletingPitch, setIsDeletingPitch] = useState(false);

  const [sponsorsList, setSponsorsList] = useState<ISponsorRelationshipItem[]>([]);
  const [sponsorsLoading, setSponsorsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'INTERESTED' | 'DEAL_ACCEPTED'>('INTERESTED');
  const [appFilter, setAppFilter] = useState<string>('ALL');
  const [sponsorSearch, setSponsorSearch] = useState<string>('');
  const [selectedSponsorId, setSelectedSponsorId] = useState<string | null>(null);
  const [selectedDealItem, setSelectedDealItem] = useState<ISponsorRelationshipItem | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [actionLoadingDealId, setActionLoadingDealId] = useState<string | null>(null);

  const [selectedEventType, setSelectedEventType] = useState('Conference');
  const [customEventType, setCustomEventType] = useState('');
  const [reportUrls, setReportUrls] = useState<string[]>(['']);
  const [showMaxReportsMsg, setShowMaxReportsMsg] = useState(false);
  const [formData, setFormData] = useState({
    event_title: '', category: 'Technology & AI', expected_date: '', location: '',
    expected_attendees: 250, target_audience: '', funding_goal: 50000, currency: 'ETB', description: '',
    contact_name: user?.name || '', contact_phone: user?.phone || '', contact_email: user?.email || '', contact_telegram: '',
  });
  const [packages, setPackages] = useState<ISponsorshipPackage[]>(DEFAULT_PACKAGES);
  const [socials, setSocials] = useState<{ platform: string; url: string }[]>([{ platform: 'LinkedIn', url: '' }, { platform: 'Website', url: '' }]);
  const [isAddSocialOpen, setIsAddSocialOpen] = useState(false);

  const [affiliationsTab, setAffiliationsTab] = useState<'past_sponsors' | 'partners' | 'co_organizers' | 'speakers'>('past_sponsors');
  const [speakers, setSpeakers] = useState<IEventSpeaker[]>([]);
  const [coOrganizers, setCoOrganizers] = useState<IEventCoOrganizer[]>([]);
  const [pastSponsors, setPastSponsors] = useState<IEventPastSponsor[]>([]);
  const [partners, setPartners] = useState<IEventPartner[]>([]);
  const [speakerDraft, setSpeakerDraft] = useState({ name: '', role: '', social: '' });
  const [coOrganizerDraft, setCoOrganizerDraft] = useState({ name: '', social: '' });
  const [pastSponsorDraft, setPastSponsorDraft] = useState({ name: '', website: '' });
  const [partnerDraft, setPartnerDraft] = useState({ name: '', social: '' });

  const loadMyApplications = async () => {
    try { setFetchLoading(true); setMyApplications(await api.sponsorship.getMyApplications()); }
    catch (err) { console.error('Failed to load organizer applications', err); }
    finally { setFetchLoading(false); }
  };

  const loadMySponsors = async () => {
    try { setSponsorsLoading(true); setSponsorsList(await api.sponsorship.getOrganizerMySponsors()); }
    catch (err) { console.error('Failed to load organizer sponsors', err); }
    finally { setSponsorsLoading(false); }
  };

  useEffect(() => { loadMyApplications(); loadMySponsors(); }, []);

  const flashMsg = (setter: (v: string | null) => void, msg: string) => {
    setter(msg);
    setTimeout(() => setter(null), 5000);
  };

  const handleAcceptDeal = async (dealId: string) => {
    setActionLoadingDealId(dealId);
    try {
      await api.sponsorship.acceptDeal(dealId);
      setSponsorsList((prev) => prev.map((i) => (i.deal_id === dealId ? { ...i, deal_status: 'DEAL_ACCEPTED' } : i)));
      if (selectedDealItem?.deal_id === dealId) setSelectedDealItem((p) => (p ? { ...p, deal_status: 'DEAL_ACCEPTED' } : null));
      flashMsg(setSuccessMessage, 'Sponsorship deal accepted! Status updated to Deal accepted.');
    } catch (err: any) { flashMsg(setErrorMessage, err.message || 'Failed to accept deal.'); }
    finally { setActionLoadingDealId(null); }
  };

  const handleRejectDeal = async (dealId: string) => {
    if (!window.confirm('Are you sure you want to decline this sponsor interest?')) return;
    setActionLoadingDealId(dealId);
    try {
      await api.sponsorship.rejectDeal(dealId);
      setSponsorsList((prev) => prev.map((i) => (i.deal_id === dealId ? { ...i, deal_status: 'REJECTED' } : i)));
      if (selectedDealItem?.deal_id === dealId) setSelectedDealItem((p) => (p ? { ...p, deal_status: 'REJECTED' } : null));
      flashMsg(setSuccessMessage, 'Sponsor interest declined.');
    } catch (err: any) { flashMsg(setErrorMessage, err.message || 'Failed to decline sponsor.'); }
    finally { setActionLoadingDealId(null); }
  };

  const handleToggleSharing = async (dealId: string, allowSharing: boolean) => {
    setActionLoadingDealId(dealId);
    try {
      await api.sponsorship.toggleAttendeeSharing(dealId, allowSharing);
      setSponsorsList((prev) => prev.map((i) => (i.deal_id === dealId ? { ...i, allow_attendee_sharing: allowSharing } : i)));
      if (selectedDealItem?.deal_id === dealId) setSelectedDealItem((p) => (p ? { ...p, allow_attendee_sharing: allowSharing } : null));
      flashMsg(setSuccessMessage, allowSharing ? 'Attendee-information sharing enabled for this sponsor.' : 'Attendee-information sharing revoked for this sponsor.');
    } catch (err: any) { flashMsg(setErrorMessage, err.message || 'Failed to update attendee-information sharing.'); }
    finally { setActionLoadingDealId(null); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setErrorMessage(null); setSuccessMessage(null);
    const socialsMap: Record<string, string> = {};
    socials.forEach((s) => { if (s.platform.trim() && s.url.trim()) socialsMap[s.platform.trim()] = s.url.trim(); });

    const validation = validateForm(applyToSponsorsFormSchema, { ...formData, packages, socials: socialsMap });
    if (!validation.success) {
      setErrorMessage(Object.values(validation.errors)[0] || 'Please provide valid pitch details.');
      setLoading(false);
      return;
    }

    try {
      const affiliations: IApplicationAffiliations = {
        speakers: speakers.filter((s) => s.name.trim()),
        co_organizers: coOrganizers.filter((c) => c.name.trim()),
        past_sponsors: pastSponsors.filter((p) => p.name.trim()),
        partners: partners.filter((p) => p.name.trim()),
      };
      await api.sponsorship.createApplication({
        ...formData,
        event_type: selectedEventType === 'Other' ? customEventType.trim() || 'Other' : selectedEventType,
        pitch_deck_url: reportUrls.map((u) => u.trim()).filter(Boolean).join(', '),
        packages, socials: socialsMap, affiliations,
      });
      setSuccessMessage('Your pitch has been published to the Sponsor Marketplace!');
      await loadMyApplications();
      setActiveTab('my-pitches');
      setFormData({
        event_title: '', category: 'Technology & AI', expected_date: '', location: '',
        expected_attendees: 250, target_audience: '', funding_goal: 50000, currency: 'ETB', description: '',
        contact_name: user?.name || '', contact_phone: user?.phone || '', contact_email: user?.email || '', contact_telegram: '',
      });
      setSelectedEventType('Conference'); setCustomEventType(''); setReportUrls(['']); setShowMaxReportsMsg(false);
      setSocials([{ platform: 'LinkedIn', url: '' }, { platform: 'Website', url: '' }]);
      setSpeakers([]); setCoOrganizers([]); setPastSponsors([]); setPartners([]);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to submit application. Please try again.');
    } finally { setLoading(false); }
  };

  const confirmDeletePitch = async () => {
    if (!pitchToDelete) return;
    try {
      setIsDeletingPitch(true);
      await api.sponsorship.deleteApplication(pitchToDelete.id);
      setMyApplications((prev) => prev.filter((a) => a.id !== pitchToDelete.id));
      setPitchToDelete(null);
      flashMsg(setSuccessMessage, 'Pitch has been withdrawn and removed from the sponsorship marketplace.');
    } catch (err: any) { flashMsg(setErrorMessage, err.message || 'Failed to delete application.'); }
    finally { setIsDeletingPitch(false); }
  };

  return {
    activeTab, setActiveTab, loading, fetchLoading, myApplications, successMessage, errorMessage,
    pitchToDelete, setPitchToDelete, isDeletingPitch, sponsorsList, sponsorsLoading, statusFilter, setStatusFilter,
    appFilter, setAppFilter, sponsorSearch, setSponsorSearch, selectedSponsorId, setSelectedSponsorId,
    selectedDealItem, setSelectedDealItem, isDrawerOpen, setIsDrawerOpen, actionLoadingDealId,
    selectedEventType, setSelectedEventType, customEventType, setCustomEventType, reportUrls, setReportUrls,
    showMaxReportsMsg, setShowMaxReportsMsg, formData, setFormData, packages, setPackages, socials, setSocials,
    isAddSocialOpen, setIsAddSocialOpen, affiliationsTab, setAffiliationsTab, speakers, setSpeakers,
    coOrganizers, setCoOrganizers, pastSponsors, setPastSponsors, partners, setPartners,
    speakerDraft, setSpeakerDraft, coOrganizerDraft, setCoOrganizerDraft, pastSponsorDraft, setPastSponsorDraft,
    partnerDraft, setPartnerDraft, loadMyApplications, loadMySponsors, handleAcceptDeal, handleRejectDeal,
    handleToggleSharing, handleSubmit, confirmDeletePitch,
  };
}

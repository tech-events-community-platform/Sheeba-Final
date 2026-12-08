import { useEffect, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { api } from '../../../services/api';
import type { ISponsorDeliverable, ISponsorshipDeal } from '../../../types/sponsorship';

export interface DeliverableFormState {
  companyName: string;
  website: string;
  tagline: string;
  primaryColor: string;
  secondaryColor: string;
  mediaKitUrl: string;
  bio: string;
  repName: string;
  repTitle: string;
  repPhone: string;
  repEmail: string;
  boothPreference: string;
  avRequirements: string;
  ticketVouchersNeeded: string;
  status: string;
}

export function useSponsorDeliverables() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [deals, setDeals] = useState<ISponsorshipDeal[]>([]);
  const [deliverablesList, setDeliverablesList] = useState<ISponsorDeliverable[]>([]);
  const [selectedDealId, setSelectedDealId] = useState<string>('');

  const mapDeliverableToForm = (del?: Partial<ISponsorDeliverable> | null): DeliverableFormState => ({
    companyName: del?.companyName || user?.companyName || user?.name || '',
    website: del?.website || (user as any)?.companyWebsite || (user as any)?.website || '',
    tagline: del?.tagline || '',
    primaryColor: del?.primaryColor || '#63474D',
    secondaryColor: del?.secondaryColor || '#FFA686',
    mediaKitUrl: del?.mediaKitUrl || '',
    bio: del?.bio || user?.bio || '',
    repName: del?.repName || user?.name || '',
    repTitle: del?.repTitle || 'Head of Sponsorships',
    repPhone: del?.repPhone || user?.phone || '',
    repEmail: del?.repEmail || user?.email || '',
    boothPreference: del?.boothPreference || 'Standard 3x3m Corner Exhibition Booth',
    avRequirements:
      del?.avRequirements ||
      '1x 55-inch LED Display screen, 2x Roll-up Banner stands, 1x 220V power strip',
    ticketVouchersNeeded:
      del?.ticketVouchersNeeded || '5 VIP Passes + 10 Standard Attendee Badges',
    status: (del?.status || 'SUBMITTED') as string,
  });

  const [form, setForm] = useState<DeliverableFormState>(() => mapDeliverableToForm(null));

  const loadDeliverablesData = async () => {
    try {
      setLoading(true);
      setErrorMessage(null);

      const [dealsData, deliverablesData] = await Promise.all([
        api.sponsorship.getMyDeals().catch(() => []),
        api.sponsorship.getMyDeliverables().catch(() => []),
      ]);

      setDeals(dealsData);
      setDeliverablesList(deliverablesData);

      const defaultDel = deliverablesData.find((d: any) => !d.dealId);

      if (defaultDel) {
        setForm(mapDeliverableToForm(defaultDel));
      } else {
        const localSaved = localStorage.getItem('sheeba_sponsor_deliverables');
        if (localSaved) {
          try {
            const parsed = JSON.parse(localSaved);
            setForm((prev) => ({ ...prev, ...parsed }));
          } catch {}
        }
      }
    } catch (err: any) {
      console.error('Failed to load deliverables:', err);
      setErrorMessage(err.message || 'Failed to load deliverables from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeliverablesData();
  }, []);

  const handleDealSelectionChange = (dealId: string) => {
    setSelectedDealId(dealId);
    setErrorMessage(null);

    if (!dealId) {
      const defaultDel = deliverablesList.find((d: any) => !d.dealId);
      if (defaultDel) {
        setForm(mapDeliverableToForm(defaultDel));
      }
    } else {
      const dealDel = deliverablesList.find((d: any) => d.dealId === dealId);
      const selectedDeal = deals.find((d) => d.id === dealId);

      if (dealDel) {
        setForm(mapDeliverableToForm(dealDel));
      } else {
        const defaultDel = deliverablesList.find((d: any) => !d.dealId);
        const base = mapDeliverableToForm(defaultDel);
        if (
          selectedDeal?.package_name?.toLowerCase().includes('platinum') ||
          selectedDeal?.package_name?.toLowerCase().includes('gold')
        ) {
          base.boothPreference = 'Premium 6x4m Central Exhibition Space';
        }
        setForm(base);
      }
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMessage(null);

    try {
      const payload = {
        dealId: selectedDealId || null,
        companyName: form.companyName,
        website: form.website || null,
        tagline: form.tagline || null,
        primaryColor: form.primaryColor,
        secondaryColor: form.secondaryColor,
        mediaKitUrl: form.mediaKitUrl || null,
        bio: form.bio || null,
        boothPreference: form.boothPreference || null,
        avRequirements: form.avRequirements || null,
        ticketVouchersNeeded: form.ticketVouchersNeeded || null,
        repName: form.repName,
        repTitle: form.repTitle,
        repPhone: form.repPhone,
        repEmail: form.repEmail,
        status: form.status || 'SUBMITTED',
      };

      await api.sponsorship.saveDeliverable(payload);
      localStorage.setItem('sheeba_sponsor_deliverables', JSON.stringify(form));

      const freshList = await api.sponsorship.getMyDeliverables().catch(() => []);
      setDeliverablesList(freshList);

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 5000);
    } catch (err: any) {
      console.error('Failed to save deliverable:', err);
      setErrorMessage(err.message || 'Failed to persist deliverables to PostgreSQL.');
    } finally {
      setSaving(false);
    }
  };

  const currentDeal = deals.find((d) => d.id === selectedDealId);

  return {
    loading,
    saving,
    savedSuccess,
    errorMessage,
    deals,
    selectedDealId,
    form,
    setForm,
    currentDeal,
    handleDealSelectionChange,
    handleSave,
  };
}

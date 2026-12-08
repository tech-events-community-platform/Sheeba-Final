import { useEffect, useRef, useState } from 'react';
import type { Event, EventType, PaymentDestination } from '../../../types/event';
import { api } from '../../../services/api';
import { uploadToCloudinary, getCloudinaryConfig, saveCloudinaryConfig } from '../../../utils/cloudinary';
import { formatDateForInput } from '../../../utils/date';
import { validateForm } from '../../../utils/validation';
import { editEventSchema } from '../../../schemas/event.schema';

export interface EditEventFormState {
  title: string; type: EventType; customType: string; date: string; startTime: string; endTime: string;
  location: string; venueName: string; description: string; capacity: number; isPaid: boolean; ticketPrice: number;
  requiresApproval: boolean; requiresScanners: boolean; isPublicized: boolean; posterImageUrl: string;
}

const DEFAULT_FORM: EditEventFormState = {
  title: '', type: 'summit', customType: '', date: '', startTime: '09:00 AM', endTime: '05:00 PM',
  location: '', venueName: '', description: '', capacity: 100, isPaid: false, ticketPrice: 0,
  requiresApproval: false, requiresScanners: false, isPublicized: false, posterImageUrl: '',
};

export function useEditEventForm(
  event: Event | null, isOpen: boolean, onClose: () => void, onEventUpdated: (ev: Event) => void,
) {
  const [formData, setFormData] = useState<EditEventFormState>(DEFAULT_FORM);
  const [bannerSource, setBannerSource] = useState<'upload' | 'url'>('url');
  const [isUploadingBanner, setIsUploadingBanner] = useState(false);
  const [bannerUploadError, setBannerUploadError] = useState<string | null>(null);
  const [showCloudinaryConfig, setShowCloudinaryConfig] = useState(false);
  const [tempCloudName, setTempCloudName] = useState(() => getCloudinaryConfig().cloudName);
  const [tempUploadPreset, setTempUploadPreset] = useState(() => getCloudinaryConfig().uploadPreset);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentDestination[]>([]);

  useEffect(() => {
    if (event && isOpen) {
      const standardTypes: EventType[] = ['summit', 'workshop', 'meetup', 'hackathon', 'conference'];
      const isStandard = standardTypes.includes(event.type as EventType);
      setFormData({
        title: event.title || '', type: isStandard ? (event.type as EventType) : 'other',
        customType: isStandard ? '' : event.type || '', date: formatDateForInput(event.date),
        startTime: event.startTime || '09:00 AM', endTime: event.endTime || '05:00 PM',
        location: event.location || '', venueName: event.venueName || event.location || '',
        description: event.description || '', capacity: event.capacity || 100,
        isPaid: Boolean(event.isPaid), ticketPrice: event.ticketPrice || 0,
        requiresApproval: Boolean(event.requiresApproval), requiresScanners: Boolean(event.requiresScanners),
        isPublicized: Boolean(event.isPublicized), posterImageUrl: event.posterImageUrl || event.bannerUrl || '',
      });
      setPaymentMethods(
        event.paymentMethods?.length ? event.paymentMethods
          : [{ id: 'pm_1', provider: 'cbe', accountNumber: '100098765432', accountHolder: 'Event Organizer', label: 'CBE Official Account' }],
      );
      setBannerSource('upload'); setErrorMsg(null); setSuccessMsg(null); setBannerUploadError(null);
    }
  }, [event, isOpen]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingBanner(true); setBannerUploadError(null);
    try {
      const url = await uploadToCloudinary(file);
      setFormData((p) => ({ ...p, posterImageUrl: url }));
    } catch (err: any) { setBannerUploadError(err.message || 'Failed to upload image to Cloudinary.'); }
    finally { setIsUploadingBanner(false); if (fileInputRef.current) fileInputRef.current.value = ''; }
  };

  const handleSaveCloudinaryConfig = () => {
    if (!tempCloudName.trim() || !tempUploadPreset.trim()) { alert('Please enter both Cloud Name and Upload Preset'); return; }
    saveCloudinaryConfig(tempCloudName.trim(), tempUploadPreset.trim());
    setShowCloudinaryConfig(false);
    setTimeout(() => { fileInputRef.current?.click(); }, 150);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!event) return;
    setErrorMsg(null); setSuccessMsg(null);
    const activePaymentMethods = formData.isPaid ? paymentMethods.filter((pm) => pm.accountNumber?.trim()) : [];
    if (formData.isPaid && activePaymentMethods.length === 0) {
      setErrorMsg('Paid events require at least one payment receiving method (e.g. CBE, Telebirr) with a valid account number.');
      return;
    }
    const validation = validateForm(editEventSchema, { ...formData, paymentMethods: activePaymentMethods });
    if (!validation.success) { setErrorMsg(validation.error); return; }

    setIsSubmitting(true);
    try {
      const finalType = formData.type === 'other' ? (formData.customType.trim() || 'Event') : formData.type;
      const updated = await api.events.update(event.id, {
        title: formData.title.trim(), type: finalType as EventType, date: formData.date,
        startTime: formData.startTime.trim(), endTime: formData.endTime.trim(),
        time: `${formData.startTime || '09:00 AM'} - ${formData.endTime || '05:00 PM'} EAT`,
        location: formData.location.trim(), venueName: formData.venueName.trim() || formData.location.trim(),
        description: formData.description.trim(), capacity: Number(formData.capacity) || 100,
        isPaid: Boolean(formData.isPaid), ticketPrice: formData.isPaid ? Number(formData.ticketPrice) || 0 : 0,
        paymentMethods: activePaymentMethods, requiresApproval: Boolean(formData.requiresApproval),
        isPublicized: Boolean(formData.isPublicized), posterImageUrl: formData.posterImageUrl.trim(), bannerUrl: formData.posterImageUrl.trim(),
      });
      setSuccessMsg('Event details updated and live on your generated link!');
      onEventUpdated(updated);
      setTimeout(() => { onClose(); }, 1100);
    } catch (err: any) {
      console.error('Failed to update event:', err);
      setErrorMsg(err.message || 'Failed to update event. Please try again.');
    } finally { setIsSubmitting(false); }
  };

  return {
    formData, setFormData, bannerSource, setBannerSource, isUploadingBanner, bannerUploadError,
    showCloudinaryConfig, setShowCloudinaryConfig, tempCloudName, setTempCloudName, tempUploadPreset, setTempUploadPreset,
    fileInputRef, handleFileUpload, handleSaveCloudinaryConfig, isSubmitting, errorMsg, successMsg,
    paymentMethods, handleSubmit,
    handleAddPaymentMethod: () => setPaymentMethods((p) => [...p, { id: `pm_${Date.now()}`, provider: 'cbe', accountNumber: '', accountHolder: '', label: '' }]),
    handleRemovePaymentMethod: (i: number) => setPaymentMethods((p) => p.filter((_, idx) => idx !== i)),
    handleUpdatePaymentMethod: (i: number, f: keyof PaymentDestination, val: string) => setPaymentMethods((p) => p.map((pm, idx) => (idx === i ? { ...pm, [f]: val } : pm))),
  };
}

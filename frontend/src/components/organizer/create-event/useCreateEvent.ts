import { useEffect, useRef, useState } from 'react';
import { api } from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import type { EventType, PaymentDestination, RegistrationQuestion } from '../../../types/event';
import { getCloudinaryConfig, saveCloudinaryConfig, uploadToCloudinary } from '../../../utils/cloudinary';
import { validateForm } from '../../../utils/validation';
import { eventFormSchema } from '../../../schemas/event.schema';
import { useCreateEventQuestions } from './useCreateEventQuestions';

export function useCreateEvent() {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<any | null>(null);
  const [loadingSubscription, setLoadingSubscription] = useState(true);
  const [isLimitReached, setIsLimitReached] = useState(false);

  useEffect(() => {
    const fetchSub = async () => {
      try {
        setLoadingSubscription(true);
        const sub = await api.events.getMySubscription();
        if (sub) {
          setSubscription(sub);
          const maxEvents = Number(sub.max_events ?? sub.maxEvents ?? 1);
          const used = Number(sub.events_used ?? sub.eventsUsed ?? 0);
          if (used >= maxEvents || (sub.remaining_events !== undefined && sub.remaining_events <= 0)) setIsLimitReached(true);
        }
      } catch (err) { console.error('Failed to load organizer subscription:', err); }
      finally { setLoadingSubscription(false); }
    };
    if (user?.id) fetchSub();
  }, [user?.id]);

  const [formData, setFormData] = useState({
    title: '', type: 'meetup' as EventType, date: '', startTime: '09:00 AM', endTime: '05:00 PM',
    location: '', capacity: 100, isPaid: false, isPublicized: false, ticketPrice: 0, requiresApproval: false,
    description: '', posterImageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
  });
  const [selectedTypeOption, setSelectedTypeOption] = useState('meetup');
  const [customTypeInput, setCustomTypeInput] = useState('');
  const [paymentMethods, setPaymentMethods] = useState<PaymentDestination[]>([
    { id: 'pm_1', provider: 'cbe', accountNumber: '100098765432', accountHolder: user?.organization || user?.name || 'Sheeba Events', label: 'Commercial Bank of Ethiopia' },
    { id: 'pm_2', provider: 'telebirr', accountNumber: '09876543221', accountHolder: user?.organization || user?.name || 'Sheeba Events', label: 'Telebirr Mobile Payment' },
  ]);
  const [requiresScanners, setRequiresScanners] = useState(false);
  const [scannerEmails, setScannerEmails] = useState<string[]>(['']);
  const [requestExhibitors, setRequestExhibitors] = useState(true);
  const [bannerSource, setBannerSource] = useState<'upload' | 'url'>('upload');
  const [isUploadingBanner, setIsUploadingBanner] = useState(false);
  const [bannerUploadError, setBannerUploadError] = useState<string | null>(null);
  const [showCloudinaryConfigModal, setShowCloudinaryConfigModal] = useState(false);
  const [tempCloudName, setTempCloudName] = useState(() => getCloudinaryConfig().cloudName);
  const [tempUploadPreset, setTempUploadPreset] = useState(() => getCloudinaryConfig().uploadPreset);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdEvent, setCreatedEvent] = useState<any | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const qState = useCreateEventQuestions(user?.id);

  const clearCustomTypeError = () => {
    if (errors.customType) setErrors((prev) => { const n = { ...prev }; delete n.customType; return n; });
  };

  const handleTypeChange = (val: string) => {
    setSelectedTypeOption(val);
    setFormData((p) => ({ ...p, type: (val === 'other' ? customTypeInput.trim() || 'other' : val) as EventType }));
    clearCustomTypeError();
  };

  const handleCustomTypeChange = (val: string) => {
    setCustomTypeInput(val);
    setFormData((p) => ({ ...p, type: (val.trim() || 'other') as EventType }));
    clearCustomTypeError();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingBanner(true); setBannerUploadError(null);
    try {
      const url = await uploadToCloudinary(file);
      setFormData((p) => ({ ...p, posterImageUrl: url }));
    }
    catch (err: any) { setBannerUploadError(err.message || 'Failed to upload image. Please try again.'); }
    finally { setIsUploadingBanner(false); if (fileInputRef.current) fileInputRef.current.value = ''; }
  };

  const handleSaveCloudinaryConfig = () => {
    if (!tempCloudName.trim() || !tempUploadPreset.trim()) { alert('Please enter both Cloud Name and Upload Preset'); return; }
    saveCloudinaryConfig(tempCloudName.trim(), tempUploadPreset.trim());
    setShowCloudinaryConfigModal(false);
    setTimeout(() => fileInputRef.current?.click(), 150);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSubmitError(null);
    const result = validateForm(eventFormSchema, { ...formData, selectedTypeOption, customTypeInput, paymentMethods: formData.isPaid ? paymentMethods : [] });
    if (!result.success) { setErrors(result.errors); setSubmitError('Please review and correct the highlighted fields before submitting.'); return; }
    setErrors({}); setIsSubmitting(true);
    try {
      const finalType = (selectedTypeOption === 'other' ? customTypeInput.trim() || 'other' : selectedTypeOption) as EventType;
      const formattedQuestions: RegistrationQuestion[] = qState.questions
        .filter((q) => q.questionText.trim().length > 0)
        .map((q, idx) => ({ id: q.id, questionText: q.questionText.trim(), type: q.type, options: q.type === 'choice' || q.type === 'multi_choice' ? q.options.filter((o) => o.trim()) : undefined, isRequired: q.isRequired, order: idx + 1 }));
      let cleanScannerEmails: string[] = [];
      if (requiresScanners) {
        cleanScannerEmails = scannerEmails.map((em) => em.trim().toLowerCase()).filter(Boolean);
        if (new Set(cleanScannerEmails).size !== cleanScannerEmails.length) { setSubmitError('Duplicate scanner email address found. Each assigned scanner email must be unique.'); setIsSubmitting(false); return; }
        const invalidEmail = cleanScannerEmails.find((em) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em));
        if (invalidEmail) { setSubmitError(`Invalid scanner email address: "${invalidEmail}". Please enter a valid email.`); setIsSubmitting(false); return; }
      }
      const newEvent = await api.events.create({
        title: formData.title, type: finalType, date: formData.date, startTime: formData.startTime, endTime: formData.endTime,
        time: `${formData.startTime} - ${formData.endTime} EAT`, location: formData.location, venueName: formData.location.split(',')[0],
        capacity: Number(formData.capacity), description: formData.description, isPaid: formData.isPaid, isPublicized: formData.isPublicized,
        ticketPrice: formData.isPaid ? Number(formData.ticketPrice) : 0, paymentMethods: formData.isPaid ? paymentMethods : [], currency: 'ETB',
        requiresApproval: formData.requiresApproval, organizerId: user?.id || 'demo-organizer-001',
        organizerName: user?.organization || user?.name || 'GDG Addis', bannerUrl: formData.posterImageUrl, posterImageUrl: formData.posterImageUrl,
        requiresScanners, scannerEmails: cleanScannerEmails, requestExhibitors, customQuestions: formattedQuestions, includeDefaultQuestions: qState.includeDefaultQuestions,
      });
      if (requestExhibitors && newEvent?.id) {
        try { await api.exhibitors.saveCall(newEvent.id, { isEnabled: true, status: 'open', totalSpaceSqm: 50, pricePerSqm: 0, pricingMode: 'per_sqm', maxExhibitors: 20 }); }
        catch (exErr) { console.warn('Could not auto-initialize exhibitor call for new event:', exErr); }
      }
      setCreatedEvent(newEvent);
    } catch (err: any) {
      console.error('Error creating event:', err);
      setSubmitError(err?.response?.data?.message || err?.data?.message || err?.message || 'Unable to create event. Please check your network connection and credentials.');
    } finally { setIsSubmitting(false); }
  };

  return {
    user, subscription, loadingSubscription, isLimitReached, formData, setFormData, selectedTypeOption, customTypeInput,
    handleTypeChange, handleCustomTypeChange, paymentMethods,
    handleAddPaymentMethod: () => setPaymentMethods((p) => [...p, { id: `pm_${Date.now()}`, provider: 'telebirr', accountNumber: '', accountHolder: user?.organization || user?.name || '', label: '' }]),
    handleUpdatePaymentMethod: (i: number, field: keyof PaymentDestination, val: string) => setPaymentMethods((p) => p.map((pm, idx) => (idx === i ? { ...pm, [field]: val } : pm))),
    handleRemovePaymentMethod: (i: number) => setPaymentMethods((p) => p.filter((_, idx) => idx !== i)),
    requiresScanners, setRequiresScanners, scannerEmails,
    handleAddScannerEmail: () => setScannerEmails((p) => [...p, '']),
    handleUpdateScannerEmail: (i: number, val: string) => setScannerEmails((p) => p.map((em, idx) => (idx === i ? val : em))),
    handleRemoveScannerEmail: (i: number) => setScannerEmails((p) => { const n = p.filter((_, idx) => idx !== i); return n.length ? n : ['']; }),
    requestExhibitors, setRequestExhibitors, bannerSource, setBannerSource, isUploadingBanner, bannerUploadError, setBannerUploadError,
    showCloudinaryConfigModal, setShowCloudinaryConfigModal, tempCloudName, setTempCloudName, tempUploadPreset, setTempUploadPreset,
    fileInputRef, handleFileUpload, handleSaveCloudinaryConfig, errors, submitError, setSubmitError, isSubmitting, createdEvent,
    copiedLink, handleCopyShareLink: () => { if (!createdEvent) return; navigator.clipboard.writeText(`${window.location.origin}/e/${createdEvent.shareLinkToken}`); setCopiedLink(true); setTimeout(() => setCopiedLink(false), 3000); },
    handleSubmit, ...qState,
  };
}

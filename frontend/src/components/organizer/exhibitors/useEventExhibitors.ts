import { useCallback, useEffect, useState } from 'react';
import { api } from '../../../services/api';
import type { ExhibitorPricingMode, IEventVendor, IExhibitorCall, IExhibitorPaymentConfig, IManualVendorPayload } from '../../../types/exhibitor';
import type { RegistrationQuestion } from '../../../types/event';
import { useVendorReceiptReview } from './useVendorReceiptReview';

const INITIAL_MANUAL_FORM: IManualVendorPayload = {
  businessName: '', category: '', contactName: '', contactEmail: '', contactPhone: '',
  showcaseDescription: '', specialRequirements: '', spaceSqm: 1, boothNumber: '', source: 'manual', logoUrl: '', websiteUrl: '',
};

export function useEventExhibitors(eventId: string) {
  const [loading, setLoading] = useState(true);
  const [call, setCall] = useState<(IExhibitorCall & { stats?: { confirmedCount: number; totalSpaceAllocated: number; totalSpaceRemaining: number } }) | null>(null);
  const [vendors, setVendors] = useState<IEventVendor[]>([]);
  const [vendorSearch, setVendorSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const [isEnabled, setIsEnabled] = useState(false);
  const [isPaid, setIsPaid] = useState(true);
  const [callStatus, setCallStatus] = useState<'draft' | 'open' | 'closed'>('draft');
  const [pricingMode, setPricingMode] = useState<ExhibitorPricingMode>('per_sqm');
  const [totalSpaceSqm, setTotalSpaceSqm] = useState<number>(0);
  const [pricePerSqm, setPricePerSqm] = useState<number>(0);
  const [fixedFee, setFixedFee] = useState<number>(0);
  const [sheebaCutPercent] = useState<number>(30);
  const [maxExhibitors, setMaxExhibitors] = useState<number>(10);
  const [description, setDescription] = useState('');
  const [specifications, setSpecifications] = useState('');
  const [applicationDeadline, setApplicationDeadline] = useState('');
  const [hasBoothNumbers, setHasBoothNumbers] = useState(true);
  const [hasVendorCheckin, setHasVendorCheckin] = useState(false);
  const [customQuestions, setCustomQuestions] = useState<RegistrationQuestion[]>([]);
  const [paymentConfig, setPaymentConfig] = useState<IExhibitorPaymentConfig>({ allowChapa: true, allowManual: false, instructions: '', destinations: [] });
  const [isSavingCall, setIsSavingCall] = useState(false);
  const [isTogglingEnable, setIsTogglingEnable] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isQuestionsModalOpen, setIsQuestionsModalOpen] = useState(false);

  const [isAddVendorModalOpen, setIsAddVendorModalOpen] = useState(false);
  const [isSubmittingVendor, setIsSubmittingVendor] = useState(false);
  const [vendorModalError, setVendorModalError] = useState<string | null>(null);
  const [manualForm, setManualForm] = useState<IManualVendorPayload>(INITIAL_MANUAL_FORM);

  const [editingVendor, setEditingVendor] = useState<IEventVendor | null>(null);
  const [isUpdatingVendor, setIsUpdatingVendor] = useState(false);
  const [deletingVendor, setDeletingVendor] = useState<IEventVendor | null>(null);
  const [isDeletingVendor, setIsDeletingVendor] = useState(false);
  const [reviewingVendor, setReviewingVendor] = useState<IEventVendor | null>(null);
  const [acceptingVendorId, setAcceptingVendorId] = useState<string | null>(null);
  const [confirmingVendor, setConfirmingVendor] = useState<IEventVendor | null>(null);
  const [rejectingVendor, setRejectingVendor] = useState<IEventVendor | null>(null);
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [isSubmittingDecision, setIsSubmittingDecision] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showNotification = (type: 'success' | 'error', text: string) => {
    setFeedbackMsg({ type, text });
    setTimeout(() => setFeedbackMsg(null), 5000);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [callData, vendorsData] = await Promise.all([api.exhibitors.getCall(eventId), api.exhibitors.getVendors(eventId)]);
      setCall(callData);
      setIsEnabled(Boolean(callData.isEnabled ?? (callData as any).is_enabled));
      setIsPaid(callData.isPaid !== false && (callData as any).is_paid !== false && callData.pricingMode !== 'free');
      setCallStatus(callData.status || 'draft');
      setPricingMode(callData.pricingMode || (callData as any).pricing_mode || 'per_sqm');
      setTotalSpaceSqm(Number(callData.totalSpaceSqm ?? (callData as any).total_space_sqm) || 0);
      setPricePerSqm(Number(callData.pricePerSqm ?? (callData as any).price_per_sqm) || 0);
      setFixedFee(Number(callData.fixedFee ?? (callData as any).fixed_fee) || 0);
      setMaxExhibitors(Number(callData.maxExhibitors ?? (callData as any).max_exhibitors) || 10);
      setDescription(callData.description || '');
      setSpecifications(callData.specifications || '');
      const rawDeadline = callData.applicationDeadline || (callData as any).application_deadline;
      setApplicationDeadline(rawDeadline ? new Date(rawDeadline).toISOString().split('T')[0] : '');
      setHasBoothNumbers(Boolean(callData.hasBoothNumbers ?? (callData as any).has_booth_numbers ?? true));
      setHasVendorCheckin(Boolean(callData.hasVendorCheckin ?? (callData as any).has_vendor_checkin ?? false));
      setCustomQuestions(callData.customQuestions || (callData as any).custom_questions || []);
      setPaymentConfig(callData.paymentConfig || (callData as any).payment_config || { allowChapa: true, allowManual: false, instructions: '', destinations: [] });
      setVendors(vendorsData.vendors || []);
    } catch (err: any) {
      showNotification('error', err.message || 'Failed to load exhibitor information.');
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const receiptReview = useVendorReceiptReview(eventId, fetchData, showNotification);

  const buildCallPayload = (enabled: boolean, statusVal: 'draft' | 'open' | 'closed') => ({
    isEnabled: enabled, isPaid, status: statusVal, pricingMode: isPaid ? pricingMode : ('free' as ExhibitorPricingMode),
    totalSpaceSqm: Number(totalSpaceSqm) || 0, pricePerSqm: isPaid ? Number(pricePerSqm) || 0 : 0,
    fixedFee: isPaid ? Number(fixedFee) || 0 : 0, maxExhibitors: Number(maxExhibitors) || 10,
    description: description.trim() || undefined, specifications: specifications.trim() || undefined,
    applicationDeadline: applicationDeadline ? new Date(applicationDeadline).toISOString() : undefined,
    hasBoothNumbers, hasVendorCheckin, customQuestions, paymentConfig: isPaid ? paymentConfig : {},
  });

  const handleToggleEnable = async (enableState: boolean) => {
    setIsTogglingEnable(true);
    try {
      await api.exhibitors.saveCall(eventId, buildCallPayload(enableState, enableState ? 'open' : 'closed'));
      await fetchData();
      showNotification('success', enableState ? 'Exhibitors turned ON for this event.' : 'Exhibitors turned OFF for this event.');
    } catch (err: any) { showNotification('error', err.message || 'Failed to update exhibitor status.'); }
    finally { setIsTogglingEnable(false); }
  };

  const handleSaveCall = async (e: React.FormEvent) => {
    e.preventDefault(); setIsSavingCall(true);
    try {
      await api.exhibitors.saveCall(eventId, buildCallPayload(true, callStatus));
      showNotification('success', 'Exhibitor call specifications saved successfully!');
      setIsSettingsOpen(false); fetchData();
    } catch (err: any) { showNotification('error', err.message || 'Failed to save exhibitor call settings.'); }
    finally { setIsSavingCall(false); }
  };

  const handleAddManualVendor = async (e: React.FormEvent) => {
    e.preventDefault(); setVendorModalError(null); setIsSubmittingVendor(true);
    try {
      await api.exhibitors.addManualVendor(eventId, manualForm);
      showNotification('success', `Added "${manualForm.businessName}" to event vendors!`);
      setIsAddVendorModalOpen(false); setManualForm(INITIAL_MANUAL_FORM); fetchData();
    } catch (err: any) { setVendorModalError(err.message || 'Failed to add vendor.'); }
    finally { setIsSubmittingVendor(false); }
  };

  const handleUpdateVendor = async (e: React.FormEvent) => {
    e.preventDefault(); if (!editingVendor) return;
    setIsUpdatingVendor(true);
    try {
      const vendorIsPaid = editingVendor.isPaid !== false && isPaid;
      await api.exhibitors.updateVendor(eventId, editingVendor.id, {
        businessName: editingVendor.businessName, category: editingVendor.category || undefined, contactName: editingVendor.contactName,
        contactEmail: editingVendor.contactEmail, contactPhone: editingVendor.contactPhone || undefined,
        showcaseDescription: editingVendor.showcaseDescription || undefined, specialRequirements: editingVendor.specialRequirements || undefined,
        spaceSqm: editingVendor.spaceSqm, isPaid: vendorIsPaid,
        pricePerSqm: vendorIsPaid ? (editingVendor.organizerPricePerSqm !== undefined ? Number(editingVendor.organizerPricePerSqm) : undefined) : 0,
        paymentStatus: vendorIsPaid ? editingVendor.paymentStatus : 'paid', boothNumber: editingVendor.boothNumber || undefined,
        status: editingVendor.status, logoUrl: editingVendor.logoUrl !== undefined ? editingVendor.logoUrl : ((editingVendor as any).logo_url || undefined),
      });
      showNotification('success', `Vendor "${editingVendor.businessName}" updated successfully.`);
      setEditingVendor(null); fetchData();
    } catch (err: any) { showNotification('error', err.message || 'Failed to update vendor.'); }
    finally { setIsUpdatingVendor(false); }
  };

  const handleDealVendor = async (vendor: IEventVendor) => {
    if (acceptingVendorId || isSubmittingDecision) return;
    setAcceptingVendorId(vendor.id);
    try {
      const updated = await api.exhibitors.updateVendor(eventId, vendor.id, { status: 'confirmed' });
      await fetchData();
      showNotification('success', `Deal confirmed with "${vendor.businessName}"! Moved to Dealt Exhibitors.`);
      if (reviewingVendor?.id === vendor.id) setReviewingVendor(updated);
      setConfirmingVendor(null);
    } catch (err: any) { showNotification('error', err.message || 'Failed to complete deal.'); }
    finally { setAcceptingVendorId(null); }
  };

  const handleRejectVendor = async (e: React.FormEvent) => {
    e.preventDefault(); if (!rejectingVendor || isSubmittingDecision) return;
    setIsSubmittingDecision(true);
    try {
      const updated = await api.exhibitors.updateVendor(eventId, rejectingVendor.id, { status: 'rejected', rejectionReason: rejectionReason.trim() || undefined });
      showNotification('success', `Application for "${rejectingVendor.businessName}" rejected.`);
      if (reviewingVendor?.id === rejectingVendor.id) setReviewingVendor(updated);
      setRejectingVendor(null); setRejectionReason(''); fetchData();
    } catch (err: any) { showNotification('error', err.message || 'Failed to reject application.'); }
    finally { setIsSubmittingDecision(false); }
  };

  const handleDeleteVendor = async () => {
    if (!deletingVendor) return;
    setIsDeletingVendor(true);
    try {
      await api.exhibitors.deleteVendor(eventId, deletingVendor.id);
      showNotification('success', `Removed "${deletingVendor.businessName}" from vendors.`);
      setDeletingVendor(null); fetchData();
    } catch (err: any) { showNotification('error', err.message || 'Failed to remove vendor.'); }
    finally { setIsDeletingVendor(false); }
  };

  return {
    loading, call, vendors, vendorSearch, setVendorSearch, sourceFilter, setSourceFilter, statusFilter, setStatusFilter,
    isEnabled, isPaid, setIsPaid, callStatus, setCallStatus, pricingMode, setPricingMode, totalSpaceSqm, setTotalSpaceSqm,
    pricePerSqm, setPricePerSqm, fixedFee, setFixedFee, sheebaCutPercent, maxExhibitors, setMaxExhibitors, description, setDescription,
    specifications, setSpecifications, applicationDeadline, setApplicationDeadline, hasBoothNumbers, setHasBoothNumbers,
    hasVendorCheckin, setHasVendorCheckin, customQuestions, setCustomQuestions, paymentConfig, setPaymentConfig,
    isSavingCall, isTogglingEnable, isSettingsOpen, setIsSettingsOpen, isQuestionsModalOpen, setIsQuestionsModalOpen,
    isAddVendorModalOpen, setIsAddVendorModalOpen, isSubmittingVendor, vendorModalError, manualForm, setManualForm,
    editingVendor, setEditingVendor, isUpdatingVendor, deletingVendor, setDeletingVendor, isDeletingVendor,
    reviewingVendor, setReviewingVendor, acceptingVendorId, confirmingVendor, setConfirmingVendor,
    rejectingVendor, setRejectingVendor, rejectionReason, setRejectionReason, isSubmittingDecision,
    feedbackMsg, setFeedbackMsg, handleToggleEnable, handleSaveCall, handleAddManualVendor, handleUpdateVendor,
    handleDealVendor, handleRejectVendor, handleDeleteVendor, ...receiptReview,
  };
}

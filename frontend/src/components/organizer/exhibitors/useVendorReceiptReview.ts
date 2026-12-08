import { useState } from 'react';
import { api } from '../../../services/api';
import type { IBoothReceipt, IEventVendor } from '../../../types/exhibitor';

export function useVendorReceiptReview(
  eventId: string,
  fetchData: () => Promise<void>,
  showNotification: (type: 'success' | 'error', text: string) => void
) {
  const [reviewingReceiptVendor, setReviewingReceiptVendor] = useState<IEventVendor | null>(null);
  const [vendorReceipts, setVendorReceipts] = useState<IBoothReceipt[]>([]);
  const [isLoadingVendorReceipts, setIsLoadingVendorReceipts] = useState(false);
  const [receiptFeedback, setReceiptFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmedCleared, setConfirmedCleared] = useState(false);
  const [verifyNotes, setVerifyNotes] = useState('');
  const [isVerifyingReceipt, setIsVerifyingReceipt] = useState(false);
  const [isRejectMode, setIsRejectMode] = useState(false);
  const [receiptRejectionReason, setReceiptRejectionReason] = useState('');
  const [isRejectingReceipt, setIsRejectingReceipt] = useState(false);

  const handleOpenReceiptReview = async (vendor: IEventVendor) => {
    setReviewingReceiptVendor(vendor);
    setConfirmedCleared(false);
    setVerifyNotes('');
    setIsRejectMode(false);
    setReceiptRejectionReason('');
    setReceiptFeedback(null);
    setIsLoadingVendorReceipts(true);
    try {
      setVendorReceipts(await api.exhibitors.getVendorReceipts(eventId, vendor.id));
    } catch (err: any) {
      setVendorReceipts([]);
      setReceiptFeedback({ type: 'error', text: err.message || 'Failed to load receipt history.' });
    } finally {
      setIsLoadingVendorReceipts(false);
    }
  };

  const handleVerifyReceipt = async (paymentId?: string) => {
    if (!reviewingReceiptVendor) return;
    if (!confirmedCleared) {
      setReceiptFeedback({ type: 'error', text: 'You must explicitly confirm that you independently verified funds cleared in your account.' });
      return;
    }
    setIsVerifyingReceipt(true);
    setReceiptFeedback(null);
    try {
      await api.exhibitors.verifyBoothReceipt(eventId, reviewingReceiptVendor.id, {
        confirmedCleared: true, paymentId, notes: verifyNotes.trim() || undefined,
      });
      setReceiptFeedback({ type: 'success', text: 'Receipt successfully verified! Payment recorded as SETTLED and booth confirmed.' });
      showNotification('success', `Payment verified and booth confirmed for "${reviewingReceiptVendor.businessName}".`);
      setVendorReceipts(await api.exhibitors.getVendorReceipts(eventId, reviewingReceiptVendor.id));
      fetchData();
    } catch (err: any) {
      setReceiptFeedback({ type: 'error', text: err.message || 'Failed to verify receipt.' });
    } finally {
      setIsVerifyingReceipt(false);
    }
  };

  const handleRejectReceipt = async (paymentId?: string) => {
    if (!reviewingReceiptVendor) return;
    if (receiptRejectionReason.trim().length < 3) {
      setReceiptFeedback({ type: 'error', text: 'A rejection reason of at least 3 characters is required.' });
      return;
    }
    setIsRejectingReceipt(true);
    setReceiptFeedback(null);
    try {
      await api.exhibitors.rejectBoothReceipt(eventId, reviewingReceiptVendor.id, {
        rejectionReason: receiptRejectionReason.trim(), paymentId,
      });
      setReceiptFeedback({ type: 'success', text: 'Receipt rejected. Payment marked as FAILED. The applicant may now resubmit a corrected receipt.' });
      showNotification('success', `Receipt rejected for "${reviewingReceiptVendor.businessName}".`);
      setIsRejectMode(false);
      setReceiptRejectionReason('');
      setVendorReceipts(await api.exhibitors.getVendorReceipts(eventId, reviewingReceiptVendor.id));
      fetchData();
    } catch (err: any) {
      setReceiptFeedback({ type: 'error', text: err.message || 'Failed to reject receipt.' });
    } finally {
      setIsRejectingReceipt(false);
    }
  };

  return {
    reviewingReceiptVendor, setReviewingReceiptVendor, vendorReceipts, isLoadingVendorReceipts,
    receiptFeedback, setReceiptFeedback, confirmedCleared, setConfirmedCleared, verifyNotes, setVerifyNotes,
    isVerifyingReceipt, isRejectMode, setIsRejectMode, receiptRejectionReason, setReceiptRejectionReason,
    isRejectingReceipt, handleOpenReceiptReview, handleVerifyReceipt, handleRejectReceipt,
  };
}

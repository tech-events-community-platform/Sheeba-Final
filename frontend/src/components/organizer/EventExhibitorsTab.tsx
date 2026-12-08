import React from 'react';
import { AlertCircle, Check, X } from 'lucide-react';
import { EditExhibitorQuestionsModal } from './EditExhibitorQuestionsModal';
import { ExhibitorMetricsBar } from './exhibitors/ExhibitorMetricsBar';
import { ExhibitorVendorsTable } from './exhibitors/ExhibitorVendorsTable';
import { ExhibitorCallConfigCard } from './exhibitors/ExhibitorCallConfigCard';
import { AddManualVendorModal } from './exhibitors/AddManualVendorModal';
import { EditVendorModal } from './exhibitors/EditVendorModal';
import { VendorDecisionModals } from './exhibitors/VendorDecisionModals';
import { VendorApplicationReviewModal } from './exhibitors/VendorApplicationReviewModal';
import { VendorReceiptReviewModal } from './exhibitors/VendorReceiptReviewModal';
import { useEventExhibitors } from './exhibitors/useEventExhibitors';

interface EventExhibitorsTabProps {
  eventId: string;
  eventTitle: string;
}

export const EventExhibitorsTab: React.FC<EventExhibitorsTabProps> = ({ eventId, eventTitle: _eventTitle }) => {
  const s = useEventExhibitors(eventId);

  const filteredVendors = s.vendors.filter((v) => {
    const q = s.vendorSearch.toLowerCase().trim();
    const bName = (v.businessName || (v as any).business_name || '').toLowerCase();
    const cName = (v.contactName || (v as any).contact_name || '').toLowerCase();
    const cEmail = (v.contactEmail || (v as any).contact_email || '').toLowerCase();
    const booth = (v.boothNumber || (v as any).booth_number || '').toLowerCase();
    const matchesSearch = !q || bName.includes(q) || cName.includes(q) || cEmail.includes(q) || booth.includes(q);
    const matchesSource = s.sourceFilter === 'all' || v.source === s.sourceFilter;
    const matchesStatus =
      s.statusFilter === 'all' ? true
      : s.statusFilter === 'interested' ? v.status === 'pending'
      : s.statusFilter === 'dealt' ? v.status === 'confirmed' || v.status === 'accepted_awaiting_payment'
      : s.statusFilter === 'rejected' ? v.status === 'rejected' || v.status === 'cancelled'
      : v.status === s.statusFilter;
    return matchesSearch && matchesSource && matchesStatus;
  });

  const allocatedSpace = s.call?.stats?.totalSpaceAllocated || 0;
  const remainingSpace = Math.max(0, s.totalSpaceSqm - allocatedSpace);
  const spaceUtilPercent = s.totalSpaceSqm > 0 ? Math.min(100, Math.round((allocatedSpace / s.totalSpaceSqm) * 100)) : 0;

  if (s.loading) {
    return (
      <div className="py-12 flex flex-col items-center justify-center space-y-3">
        <div className="w-7 h-7 border-3 border-[#63474D] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-gray-400 font-medium">Loading exhibitor management...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {s.feedbackMsg && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 max-w-md w-full px-4 animate-fade-in">
          <div className={`text-white px-4.5 py-3 rounded-2xl shadow-2xl flex items-center justify-between gap-3 ${
            s.feedbackMsg.type === 'success' ? 'bg-[#2D1F23] border border-emerald-500/40' : 'bg-red-900 border border-red-500/40'
          }`}>
            <div className="flex items-center gap-2.5 text-xs font-medium">
              {s.feedbackMsg.type === 'success' ? <Check className="w-4 h-4 text-emerald-400 shrink-0" /> : <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />}
              <span>{s.feedbackMsg.text}</span>
            </div>
            <button type="button" onClick={() => s.setFeedbackMsg(null)} className="text-gray-400 hover:text-white cursor-pointer"><X className="w-4 h-4" /></button>
          </div>
        </div>
      )}

      {s.isEnabled && (
        <>
          <ExhibitorMetricsBar
            totalSpaceSqm={s.totalSpaceSqm} allocatedSpace={allocatedSpace} remainingSpace={remainingSpace}
            spaceUtilPercent={spaceUtilPercent} vendors={s.vendors} maxExhibitors={s.maxExhibitors}
            isPaid={s.isPaid} pricingMode={s.pricingMode} pricePerSqm={s.pricePerSqm} fixedFee={s.fixedFee} sheebaCutPercent={s.sheebaCutPercent}
          />
          <ExhibitorVendorsTable
            vendors={s.vendors} filteredVendors={filteredVendors} isPaid={s.isPaid}
            vendorSearch={s.vendorSearch} setVendorSearch={s.setVendorSearch} sourceFilter={s.sourceFilter} setSourceFilter={s.setSourceFilter}
            statusFilter={s.statusFilter} setStatusFilter={s.setStatusFilter} acceptingVendorId={s.acceptingVendorId}
            isSubmittingDecision={s.isSubmittingDecision} onOpenAddModal={() => s.setIsAddVendorModalOpen(true)}
            onReviewVendor={s.setReviewingVendor} onOpenReceiptReview={s.handleOpenReceiptReview} onDealVendor={s.handleDealVendor}
            onRejectVendor={(v) => { s.setRejectingVendor(v); s.setRejectionReason(''); }} onEditVendor={s.setEditingVendor}
            onDeleteVendor={s.setDeletingVendor}
          />
        </>
      )}

      <ExhibitorCallConfigCard
        isEnabled={s.isEnabled} isPaid={s.isPaid} setIsPaid={s.setIsPaid} callStatus={s.callStatus} setCallStatus={s.setCallStatus}
        pricingMode={s.pricingMode} setPricingMode={s.setPricingMode} totalSpaceSqm={s.totalSpaceSqm} setTotalSpaceSqm={s.setTotalSpaceSqm}
        pricePerSqm={s.pricePerSqm} setPricePerSqm={s.setPricePerSqm} fixedFee={s.fixedFee} setFixedFee={s.setFixedFee}
        sheebaCutPercent={s.sheebaCutPercent} maxExhibitors={s.maxExhibitors} setMaxExhibitors={s.setMaxExhibitors}
        description={s.description} setDescription={s.setDescription} specifications={s.specifications} setSpecifications={s.setSpecifications}
        applicationDeadline={s.applicationDeadline} setApplicationDeadline={s.setApplicationDeadline} hasBoothNumbers={s.hasBoothNumbers}
        setHasBoothNumbers={s.setHasBoothNumbers} hasVendorCheckin={s.hasVendorCheckin} setHasVendorCheckin={s.setHasVendorCheckin}
        customQuestions={s.customQuestions} paymentConfig={s.paymentConfig} setPaymentConfig={s.setPaymentConfig}
        isSavingCall={s.isSavingCall} isTogglingEnable={s.isTogglingEnable} isSettingsOpen={s.isSettingsOpen}
        setIsSettingsOpen={s.setIsSettingsOpen} onToggleEnable={s.handleToggleEnable} onSaveCall={s.handleSaveCall}
        onOpenQuestionsModal={() => s.setIsQuestionsModalOpen(true)}
      />

      <AddManualVendorModal
        isOpen={s.isAddVendorModalOpen} isSubmitting={s.isSubmittingVendor} error={s.vendorModalError}
        manualForm={s.manualForm} setManualForm={s.setManualForm} onClose={() => s.setIsAddVendorModalOpen(false)} onSubmit={s.handleAddManualVendor}
      />

      <EditVendorModal
        vendor={s.editingVendor} setVendor={s.setEditingVendor} call={s.call} isPaid={s.isPaid}
        isUpdating={s.isUpdatingVendor} onSubmit={s.handleUpdateVendor}
      />

      <VendorApplicationReviewModal
        vendor={s.reviewingVendor} isPaid={s.isPaid} customQuestions={s.customQuestions}
        acceptingVendorId={s.acceptingVendorId} isSubmittingDecision={s.isSubmittingDecision}
        onClose={() => s.setReviewingVendor(null)} onOpenReceiptReview={s.handleOpenReceiptReview}
        onReject={(v) => { s.setRejectingVendor(v); s.setRejectionReason(''); }} onConfirmDeal={s.setConfirmingVendor}
      />

      <VendorDecisionModals
        isPaid={s.isPaid} deletingVendor={s.deletingVendor} isDeletingVendor={s.isDeletingVendor}
        onCancelDelete={() => s.setDeletingVendor(null)} onConfirmDelete={s.handleDeleteVendor}
        confirmingVendor={s.confirmingVendor} acceptingVendorId={s.acceptingVendorId}
        onCancelConfirmDeal={() => s.setConfirmingVendor(null)} onConfirmDeal={s.handleDealVendor}
        rejectingVendor={s.rejectingVendor} rejectionReason={s.rejectionReason} setRejectionReason={s.setRejectionReason}
        isSubmittingDecision={s.isSubmittingDecision}
        onCancelReject={() => { s.setRejectingVendor(null); s.setRejectionReason(''); }} onSubmitReject={s.handleRejectVendor}
      />

      <VendorReceiptReviewModal
        vendor={s.reviewingReceiptVendor} receipts={s.vendorReceipts} isLoading={s.isLoadingVendorReceipts}
        feedback={s.receiptFeedback} setFeedback={s.setReceiptFeedback} confirmedCleared={s.confirmedCleared}
        setConfirmedCleared={s.setConfirmedCleared} verifyNotes={s.verifyNotes} setVerifyNotes={s.setVerifyNotes}
        isVerifyingReceipt={s.isVerifyingReceipt} isRejectMode={s.isRejectMode} setIsRejectMode={s.setIsRejectMode}
        receiptRejectionReason={s.receiptRejectionReason} setReceiptRejectionReason={s.setReceiptRejectionReason}
        isRejectingReceipt={s.isRejectingReceipt} onClose={() => { s.setReviewingReceiptVendor(null); s.setReceiptFeedback(null); }}
        onVerify={s.handleVerifyReceipt} onReject={s.handleRejectReceipt}
      />

      <EditExhibitorQuestionsModal
        isOpen={s.isQuestionsModalOpen} onClose={() => s.setIsQuestionsModalOpen(false)}
        questions={s.customQuestions} onQuestionsUpdated={(updated) => s.setCustomQuestions(updated)}
      />
    </div>
  );
};

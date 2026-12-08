import React, { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Plus, RefreshCw } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import type { IExhibitorBooth } from '../../types/exhibitor';
import { useExhibitorBooths } from '../../components/exhibitor/booths/useExhibitorBooths';
import { useBoothPayment } from '../../components/exhibitor/booths/useBoothPayment';
import { useBoothVisitors } from '../../components/exhibitor/booths/useBoothVisitors';
import { BoothDetailView } from '../../components/exhibitor/booths/BoothDetailView';
import { BoothCardsGrid } from '../../components/exhibitor/booths/BoothCardsGrid';
import { BoothPaymentModal } from '../../components/exhibitor/booths/BoothPaymentModal';
import { BoothVisitorsModals } from '../../components/exhibitor/booths/BoothVisitorsModals';

export const ExhibitorBoothsPage: React.FC = () => {
  const [payTriggerTarget, setPayTriggerTarget] = useState<IExhibitorBooth | null>(null);
  const handleAutoPayOpen = useCallback((booth: IExhibitorBooth) => setPayTriggerTarget(booth), []);

  const b = useExhibitorBooths(handleAutoPayOpen);
  const p = useBoothPayment(b.fetchBooths);
  const v = useBoothVisitors(b.booths, b.selectedBoothId, b.fetchBooths);

  if (payTriggerTarget && p.payingBooth?.id !== payTriggerTarget.id) {
    p.setPayingBooth(payTriggerTarget);
    setPayTriggerTarget(null);
  }

  return (
    <div className="space-y-6 animate-fade-in pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-bold text-[#63474D] tracking-wider block">Exhibitor Dashboard</span>
          <h1 className="font-serif font-black text-2xl sm:text-3xl text-[#2D1F23]">My Booths &amp; Applications</h1>
          <p className="text-xs text-gray-500">Track your booth applications, payment approvals, and allocated floor spaces.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={b.fetchBooths} disabled={b.loading} icon={<RefreshCw className={`w-3.5 h-3.5 ${b.loading ? 'animate-spin' : ''}`} />}>Refresh</Button>
          <Link to="/exhibitor/explore"><Button variant="primary" size="sm" icon={<Plus className="w-3.5 h-3.5" />}>Explore More Events</Button></Link>
        </div>
      </div>

      {b.error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" /><span>{b.error}</span>
        </div>
      )}

      {b.selectedBooth ? (
        <BoothDetailView
          booth={b.selectedBooth}
          filterTab={b.filterTab}
          isExpanded={Boolean(b.expandedBoothIds[b.selectedBooth.id])}
          inlineVisitors={v.inlineVisitors[b.selectedBooth.id]}
          isLoadingVisitors={Boolean(v.loadingInlineVisitors[b.selectedBooth.id])}
          deletingVisitorId={v.deletingVisitorId}
          onBack={() => b.setSelectedBoothId(null)}
          onToggleExpand={() => b.toggleBoothExpand(b.selectedBooth!.id)}
          onExportCSV={v.handleExportInlineCSV}
          onDeleteVisitor={v.handleDeleteInlineVisitor}
          onPayClick={(booth) => { p.setPayingBooth(booth); p.setPaymentError(null); p.setPaymentSuccess(null); }}
          onViewVisitorsClick={v.handleOpenVisitorsList}
          onLogVisitorClick={(booth) => { v.setLoggingVisitorBooth(booth); v.setVisitorError(null); v.setVisitorSuccess(null); }}
        />
      ) : (
        <BoothCardsGrid
          booths={b.displayedBooths}
          loading={b.loading}
          filterTab={b.filterTab}
          timeFilter={b.timeFilter}
          dealtCount={b.dealtCount}
          awaitingCount={b.awaitingCount}
          rejectedCount={b.rejectedCount}
          upcomingCount={b.upcomingCount}
          pastCount={b.pastCount}
          onSelectFilterTab={(tab) => { b.setFilterTab(tab); b.setTimeFilter('upcoming'); }}
          onSelectTimeFilter={b.setTimeFilter}
          onSelectBooth={b.setSelectedBoothId}
        />
      )}

      <BoothPaymentModal
        booth={p.payingBooth} selectedDestinationIndex={p.selectedDestinationIndex} copiedIndex={p.copiedIndex}
        paymentOption={p.paymentOption} paymentReference={p.paymentReference} screenshotFile={p.screenshotFile}
        screenshotPreview={p.screenshotPreview} screenshotBase64={p.screenshotBase64} isUploadingScreenshot={p.isUploadingScreenshot}
        boothReceipts={p.boothReceipts} isReceiptHistoryExpanded={p.isReceiptHistoryExpanded}
        isProcessingPayment={p.isProcessingPayment} paymentError={p.paymentError} paymentSuccess={p.paymentSuccess}
        onClose={() => p.setPayingBooth(null)} onSelectDestination={p.setSelectedDestinationIndex}
        onCopyAccount={p.handleCopyAccount} onSelectPaymentOption={p.setPaymentOption}
        onPaymentReferenceChange={p.setPaymentReference} onScreenshotSelect={p.handleScreenshotSelect}
        onClearScreenshot={p.handleClearScreenshot} onToggleHistory={() => p.setIsReceiptHistoryExpanded((prev) => !prev)}
        onConfirmPayment={p.handleConfirmPayment}
      />

      <BoothVisitorsModals
        loggingVisitorBooth={v.loggingVisitorBooth} visitorName={v.visitorName} visitorEmail={v.visitorEmail}
        visitorPhone={v.visitorPhone} visitorNotes={v.visitorNotes} isSubmittingVisitor={v.isSubmittingVisitor}
        visitorError={v.visitorError} visitorSuccess={v.visitorSuccess} viewingVisitorsBooth={v.viewingVisitorsBooth}
        visitorsList={v.visitorsList} isLoadingVisitors={v.isLoadingVisitors} deletingVisitorId={v.deletingVisitorId}
        onCloseLogModal={() => v.setLoggingVisitorBooth(null)} onVisitorNameChange={v.setVisitorName}
        onVisitorEmailChange={v.setVisitorEmail} onVisitorPhoneChange={v.setVisitorPhone}
        onVisitorNotesChange={v.setVisitorNotes} onLogSubmit={v.handleLogVisitor}
        onCloseViewModal={() => v.setViewingVisitorsBooth(null)} onExportCSV={v.handleExportCSV}
        onDeleteVisitor={v.handleDeleteVisitor}
      />
    </div>
  );
};

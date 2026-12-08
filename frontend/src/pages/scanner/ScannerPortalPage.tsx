import React from 'react';
import { QrCode, RefreshCw } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useScannerPortal } from '../../components/scanner/useScannerPortal';
import { useScannerCamera } from '../../components/scanner/useScannerCamera';
import { ScannerEventHeader } from '../../components/scanner/ScannerEventHeader';
import { ScannerInputPanel } from '../../components/scanner/ScannerInputPanel';
import { ScannerInspectionPanel } from '../../components/scanner/ScannerInspectionPanel';

export { extractTicketTokenOrCode } from '../../components/scanner/scannerUtils';

export const ScannerPortalPage: React.FC = () => {
  const s = useScannerPortal();
  const cam = useScannerCamera(s.activeTab, s.selectedEventId, s.handleVerify);

  if (s.isLoadingEvents) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-3">
        <RefreshCw className="w-8 h-8 text-[#63474D] animate-spin" />
        <p className="text-xs font-bold text-[#756366]">Loading assigned gate events...</p>
      </div>
    );
  }

  if (s.assignedEvents.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4 bg-white border border-[#E8DDD7] rounded-3xl p-8 shadow-xs">
        <div className="w-14 h-14 rounded-full bg-[#FAF7F5] border border-[#E8DDD7] flex items-center justify-center mx-auto text-[#63474D]">
          <QrCode className="w-7 h-7" />
        </div>
        <h2 className="font-serif font-bold text-xl text-[#2D1F23]">
          No Active Scanner Assignments
        </h2>
        <p className="text-xs text-[#756366] leading-relaxed max-w-md mx-auto">
          You are not currently assigned as an active scanner for any events. When an event organizer adds your email address to manage door check-ins, the event will appear here automatically.
        </p>
        <div className="pt-2">
          <Button type="button" variant="outline" onClick={s.loadMyEvents} className="text-xs font-bold">
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            Check for Assignments
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ScannerEventHeader
        assignedEvents={s.assignedEvents}
        selectedEventId={s.selectedEventId}
        setSelectedEventId={s.setSelectedEventId}
        selectedEvent={s.selectedEvent}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <ScannerInputPanel
          activeTab={s.activeTab}
          setActiveTab={s.setActiveTab}
          soundEnabled={s.soundEnabled}
          setSoundEnabled={s.setSoundEnabled}
          cameras={cam.cameras}
          selectedCameraId={cam.selectedCameraId}
          setSelectedCameraId={cam.setSelectedCameraId}
          isCameraActive={cam.isCameraActive}
          cameraError={cam.cameraError}
          startCamera={cam.startCamera}
          manualCodeInput={s.manualCodeInput}
          setManualCodeInput={s.setManualCodeInput}
          isVerifying={s.isVerifying}
          onVerify={s.handleVerify}
          attendanceData={s.attendanceData}
          historySearch={s.historySearch}
          setHistorySearch={s.setHistorySearch}
          filteredHistory={s.filteredHistory}
        />

        <ScannerInspectionPanel
          successNotice={s.successNotice}
          errorNotice={s.errorNotice}
          verifiedResult={s.verifiedResult}
          isCheckingIn={s.isCheckingIn}
          onCheckIn={s.handleCheckIn}
          isUndoModalOpen={s.isUndoModalOpen}
          setIsUndoModalOpen={s.setIsUndoModalOpen}
          undoReason={s.undoReason}
          setUndoReason={s.setUndoReason}
          isUndoing={s.isUndoing}
          onUndoCheckIn={s.handleUndoCheckIn}
        />
      </div>
    </div>
  );
};

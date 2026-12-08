import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, ShieldCheck, Volume2, VolumeX } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { isEventPassed } from '../../utils/date';
import { extractTicketTokenOrCode } from '../../components/organizer/scanner/scannerTypes';
import { useScannerPage } from '../../components/organizer/scanner/useScannerPage';
import { ScannerInputTabs } from '../../components/organizer/scanner/ScannerInputTabs';
import { ScannerResultCard } from '../../components/organizer/scanner/ScannerResultCard';
import { ScannerSoftVoidModal } from '../../components/organizer/scanner/ScannerSoftVoidModal';

export { extractTicketTokenOrCode };

export const ScannerPage: React.FC = () => {
  const { id: eventId } = useParams<{ id: string }>();
  const s = useScannerPage(eventId);

  return (
    <div className="min-h-screen bg-[#FAF7F5] py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E8DDD7] shadow-xs">
          <div className="flex items-center gap-3">
            <Link to={eventId ? `/organizer/events/${eventId}` : '/organizer/events'} className="p-2 text-[#756366] hover:text-[#2D1F23] hover:bg-[#FAF7F5] rounded-xl transition-colors" title="Back to Event">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#A2666F] bg-[#F4EFEB] px-2.5 py-0.5 rounded-full">Door Duty Scanner</span>
                <span className="inline-flex items-center gap-1 text-xs text-[#2A7B5F] font-semibold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200"><ShieldCheck className="w-3.5 h-3.5" />HMAC Verified</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold font-serif text-[#2D1F23] mt-1">{s.event ? s.event.title : 'Event Scanner'}</h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#756366] mt-1">
                {s.event && (
                  <>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-[#A2666F]" />{s.event.date} • {s.event.time}</span>
                    <span>•</span><span>{s.event.location}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-center">
            {s.event && (
              <div className="bg-[#FAF7F5] px-4 py-2 rounded-xl border border-[#E8DDD7] text-right">
                <div className="text-xs text-[#756366] font-medium">Turnout</div>
                <div className="text-lg font-bold text-[#631A86]">{s.event.checkedInCount || 0} <span className="text-xs font-normal text-[#756366]">/ {s.event.registeredCount || 0}</span></div>
              </div>
            )}
            <button onClick={() => s.setSoundEnabled(!s.soundEnabled)} className={`p-2.5 rounded-xl border transition-colors ${s.soundEnabled ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-gray-100 border-gray-200 text-gray-400'}`} title={s.soundEnabled ? 'Audio Chime Enabled' : 'Audio Chime Muted'}>
              {s.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
            <Link to={`/organizer/check-in/${eventId}`}><Button variant="outline" size="sm">Roster Table</Button></Link>
          </div>
        </div>
      </div>

      {s.event && isEventPassed(s.event.date) && (
        <div className="max-w-6xl mx-auto mb-4 p-4 bg-stone-100 border border-stone-300 rounded-2xl flex items-center gap-3 text-stone-800 text-xs sm:text-sm">
          <Clock className="w-5 h-5 text-stone-600 shrink-0" />
          <div>
            <span className="font-bold">Notice: This event has concluded ({s.event.date}).</span>{' '}
            <span className="text-stone-600">Unattended ticket passes automatically expired at 11:59 PM EAT on event day. Scans of expired passes will be rejected.</span>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <ScannerInputTabs
          activeTab={s.activeTab} onSelectTab={(tab) => { s.setActiveTab(tab); s.setErrorNotice(null); }}
          cameras={s.cameras} selectedCameraId={s.selectedCameraId} onSelectCamera={(id) => { s.setSelectedCameraId(id); s.startScanner(id); }}
          isCameraActive={s.isCameraActive} cameraError={s.cameraError} isVerifying={s.isVerifying}
          onStartScanner={s.startScanner} onStopScanner={s.stopScanner}
          manualCodeInput={s.manualCodeInput} setManualCodeInput={s.setManualCodeInput} onVerify={s.handleVerify}
          searchQuery={s.searchQuery} setSearchQuery={s.setSearchQuery} searchResults={s.searchResults} isSearchingAttendees={s.isSearchingAttendees}
        />

        <ScannerResultCard
          errorNotice={s.errorNotice} successNotice={s.successNotice} verifiedResult={s.verifiedResult}
          isCheckingIn={s.isCheckingIn} isUndoing={s.isUndoing}
          onConfirmCheckIn={s.handleConfirmCheckIn} onOpenVoidModal={() => s.setIsVoidModalOpen(true)} onResetForNext={s.handleResetForNext}
        />
      </div>

      <ScannerSoftVoidModal
        isOpen={s.isVoidModalOpen} onClose={() => s.setIsVoidModalOpen(false)}
        voidReason={s.voidReason} setVoidReason={s.setVoidReason} isUndoing={s.isUndoing} onConfirm={s.handleConfirmSoftVoid}
      />
    </div>
  );
};

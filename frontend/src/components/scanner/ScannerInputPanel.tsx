import React from 'react';
import {
  AlertTriangle,
  Camera,
  QrCode,
  RefreshCw,
  Search,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Button } from '../ui/Button';
import type { ScannedAttendeeItem, ScannerAttendanceData } from './scannerUtils';
import { ScannerHistoryTab } from './ScannerHistoryTab';

interface ScannerInputPanelProps {
  activeTab: 'camera' | 'paste' | 'history';
  setActiveTab: (tab: 'camera' | 'paste' | 'history') => void;
  soundEnabled: boolean;
  setSoundEnabled: (v: boolean) => void;
  cameras: Array<{ id: string; label: string }>;
  selectedCameraId: string;
  setSelectedCameraId: (id: string) => void;
  isCameraActive: boolean;
  cameraError: string | null;
  startCamera: () => void;
  manualCodeInput: string;
  setManualCodeInput: (v: string) => void;
  isVerifying: boolean;
  onVerify: (code: string) => void;
  attendanceData: ScannerAttendanceData | null;
  historySearch: string;
  setHistorySearch: (v: string) => void;
  filteredHistory: ScannedAttendeeItem[];
}

export const ScannerInputPanel: React.FC<ScannerInputPanelProps> = (p) => (
  <div className="lg:col-span-7 bg-white border border-[#E8DDD7] rounded-3xl p-5 sm:p-6 space-y-5 shadow-xs">
    <div className="flex items-center justify-between border-b border-[#E8DDD7] pb-3">
      <div className="flex items-center gap-2">
        {[
          { key: 'camera' as const, label: 'Live Camera', icon: <Camera className="w-3.5 h-3.5" /> },
          { key: 'paste' as const, label: 'Manual Code', icon: <QrCode className="w-3.5 h-3.5" /> },
          {
            key: 'history' as const,
            label: `Scanned List (${p.attendanceData?.totalScannedCount || 0})`,
            icon: <Users className="w-3.5 h-3.5" />,
          },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => p.setActiveTab(tab.key)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              p.activeTab === tab.key
                ? 'bg-[#63474D] text-white shadow-2xs'
                : 'text-[#756366] hover:bg-[#FAF7F5]'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => p.setSoundEnabled(!p.soundEnabled)}
        className="p-1.5 text-[#756366] hover:text-[#2D1F23] rounded-lg hover:bg-[#FAF7F5] transition"
        title={p.soundEnabled ? 'Mute scan tones' : 'Unmute scan tones'}
      >
        {p.soundEnabled ? (
          <Volume2 className="w-4 h-4" />
        ) : (
          <VolumeX className="w-4 h-4 text-gray-400" />
        )}
      </button>
    </div>

    {p.activeTab === 'camera' && (
      <div className="space-y-4 animate-fade-in">
        <div className="relative aspect-square max-w-sm mx-auto rounded-3xl overflow-hidden bg-black border-2 border-[#63474D]/20 shadow-inner flex items-center justify-center">
          <div id="scanner-viewport" className="w-full h-full object-cover" />
          {!p.isCameraActive && !p.cameraError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white/80 p-4 space-y-2 bg-black/60">
              <RefreshCw className="w-8 h-8 animate-spin" />
              <p className="text-xs font-semibold">Starting camera stream...</p>
            </div>
          )}
          {p.cameraError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-red-300 p-6 space-y-2 bg-black/80 text-center">
              <AlertTriangle className="w-8 h-8 text-red-400" />
              <p className="text-xs font-semibold">{p.cameraError}</p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={p.startCamera}
                className="text-xs text-white border-white/40 mt-2"
              >
                Retry Camera
              </Button>
            </div>
          )}
        </div>

        {p.cameras.length > 1 && (
          <div className="flex items-center justify-center gap-2 text-xs">
            <span className="text-[#756366]">Switch Camera:</span>
            <select
              value={p.selectedCameraId}
              onChange={(e) => p.setSelectedCameraId(e.target.value)}
              className="px-2 py-1 bg-[#FAF7F5] border border-[#E8DDD7] rounded-lg text-[#2D1F23] focus:outline-none"
            >
              {p.cameras.map((cam) => (
                <option key={cam.id} value={cam.id}>
                  {cam.label || `Camera ${cam.id.slice(0, 5)}`}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    )}

    {p.activeTab === 'paste' && (
      <div className="space-y-4 py-4 animate-fade-in max-w-md mx-auto">
        <div className="space-y-2">
          <label className="block text-xs font-bold text-[#2D1F23]">
            Enter Ticket Code or Paste Token
          </label>
          <input
            type="text"
            value={p.manualCodeInput}
            onChange={(e) => p.setManualCodeInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                p.onVerify(p.manualCodeInput);
              }
            }}
            placeholder="e.g. SHB-XXXX-XXXX or token"
            className="w-full px-4 py-2.5 text-sm bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl focus:outline-none focus:border-[#63474D] focus:bg-white font-mono"
          />
          <p className="text-[11px] text-[#756366]">
            Supports 12-character short ticket passes and raw JWT token strings.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => p.onVerify(p.manualCodeInput)}
          disabled={p.isVerifying || !p.manualCodeInput.trim()}
          className="w-full bg-[#63474D] text-white hover:bg-[#523A3F] text-xs font-bold py-2.5 rounded-xl flex items-center justify-center gap-2"
        >
          {p.isVerifying ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              Verifying Pass...
            </>
          ) : (
            <>
              <Search className="w-3.5 h-3.5" />
              Lookup Ticket
            </>
          )}
        </Button>
      </div>
    )}

    {p.activeTab === 'history' && (
      <ScannerHistoryTab
        attendanceData={p.attendanceData}
        historySearch={p.historySearch}
        setHistorySearch={p.setHistorySearch}
        filteredHistory={p.filteredHistory}
      />
    )}
  </div>
);

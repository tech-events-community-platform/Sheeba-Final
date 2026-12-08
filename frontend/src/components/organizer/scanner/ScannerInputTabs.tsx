import React from 'react';
import { AlertTriangle, Camera, ChevronRight, QrCode, RefreshCw, Search, ShieldCheck, XCircle } from 'lucide-react';
import { Button } from '../../ui/Button';
import type { SearchAttendeeItem } from './scannerTypes';

interface ScannerInputTabsProps {
  activeTab: 'camera' | 'paste' | 'search';
  onSelectTab: (tab: 'camera' | 'paste' | 'search') => void;
  cameras: Array<{ id: string; label: string }>;
  selectedCameraId: string;
  onSelectCamera: (id: string) => void;
  isCameraActive: boolean;
  cameraError: string | null;
  isVerifying: boolean;
  onStartScanner: (camId?: string) => void;
  onStopScanner: () => void;
  manualCodeInput: string;
  setManualCodeInput: (v: string) => void;
  onVerify: (tokenOrCode: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  searchResults: SearchAttendeeItem[];
  isSearchingAttendees: boolean;
}

export const ScannerInputTabs: React.FC<ScannerInputTabsProps> = ({
  activeTab, onSelectTab, cameras, selectedCameraId, onSelectCamera, isCameraActive, cameraError, isVerifying,
  onStartScanner, onStopScanner, manualCodeInput, setManualCodeInput, onVerify,
  searchQuery, setSearchQuery, searchResults, isSearchingAttendees,
}) => (
  <div className="lg:col-span-6 flex flex-col gap-4">
    <div className="bg-white p-1.5 rounded-2xl border border-[#E8DDD7] shadow-xs flex items-center gap-1">
      {([
        { id: 'camera', label: 'Camera', icon: Camera },
        { id: 'paste', label: 'Code / Token', icon: QrCode },
        { id: 'search', label: 'Search Attendee', icon: Search },
      ] as const).map(({ id, label, icon: Icon }) => (
        <button key={id} onClick={() => onSelectTab(id)} className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm transition-all ${activeTab === id ? 'bg-[#631A86] text-white shadow-xs' : 'text-[#756366] hover:text-[#2D1F23] hover:bg-[#FAF7F5]'}`}>
          <Icon className="w-4 h-4" /><span>{label}</span>
        </button>
      ))}
    </div>

    {activeTab === 'camera' && (
      <div className="bg-white p-5 rounded-2xl border border-[#E8DDD7] shadow-xs flex flex-col gap-4">
        {cameras.length > 1 && (
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-semibold text-[#756366]">Switch Camera:</label>
            <select value={selectedCameraId} onChange={(e) => onSelectCamera(e.target.value)} className="text-xs py-1.5 px-3 rounded-xl border border-[#E8DDD7] bg-[#FAF7F5] text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#631A86]">
              {cameras.map((cam) => <option key={cam.id} value={cam.id}>{cam.label || `Camera ${cam.id.slice(0, 5)}`}</option>)}
            </select>
          </div>
        )}

        <div className="relative w-full aspect-square bg-[#0E0622] rounded-2xl overflow-hidden shadow-inner flex items-center justify-center border-2 border-[#E8DDD7]">
          <div id="sheba-qr-reader" className="w-full h-full object-cover" />
          {isCameraActive && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="w-64 h-64 border-2 border-dashed border-[#F45866] rounded-2xl relative animate-pulse flex items-center justify-center">
                <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-white" />
                <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-white" />
                <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-white" />
                <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-white" />
                <span className="text-xs font-bold text-white/80 bg-black/60 px-3 py-1 rounded-full shadow-xs">Align Attendee QR Here</span>
              </div>
            </div>
          )}
          {cameraError && (
            <div className="absolute inset-0 bg-[#0E0622]/90 flex flex-col items-center justify-center p-6 text-center">
              <AlertTriangle className="w-12 h-12 text-[#F45866] mb-3" />
              <h4 className="text-white font-bold text-sm mb-1">Camera Access Issue</h4>
              <p className="text-xs text-gray-300 max-w-xs mb-4">{cameraError}</p>
              <Button size="sm" onClick={() => onStartScanner()} className="bg-[#631A86] hover:bg-[#521370] text-white"><RefreshCw className="w-4 h-4 mr-2" />Try Again</Button>
            </div>
          )}
          {isVerifying && (
            <div className="absolute inset-0 bg-black/50 backdrop-blur-xs flex flex-col items-center justify-center text-white">
              <RefreshCw className="w-8 h-8 animate-spin text-[#F45866] mb-2" /><span className="text-sm font-bold">Verifying Signature...</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-[#756366] px-1">
          <span>⚡ Auto-reads upon alignment</span>
          {isCameraActive
            ? <button onClick={onStopScanner} className="text-amber-700 hover:text-amber-900 font-semibold">Pause Camera</button>
            : <button onClick={() => onStartScanner()} className="text-[#631A86] hover:text-[#521370] font-semibold">Resume Camera</button>}
        </div>
      </div>
    )}

    {activeTab === 'paste' && (
      <div className="bg-white p-5 rounded-2xl border border-[#E8DDD7] shadow-xs flex flex-col gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#756366] mb-1.5">Ticket Code or Signed Token</label>
          <div className="relative">
            <input type="text" value={manualCodeInput} onChange={(e) => setManualCodeInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') onVerify(manualCodeInput); }} placeholder="e.g. SHB-8921-2026 or paste signed JWT" className="w-full py-3 pl-4 pr-10 text-sm bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-[#2D1F23] font-mono focus:outline-none focus:ring-2 focus:ring-[#631A86]" />
            {manualCodeInput && <button onClick={() => setManualCodeInput('')} className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600"><XCircle className="w-4 h-4" /></button>}
          </div>
          <p className="text-xs text-[#756366] mt-1.5">Accepts short ticket code (e.g. <code>SHB-A7K2-2026</code>) or full signed QR payload.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => onVerify(manualCodeInput)} disabled={!manualCodeInput.trim() || isVerifying} className="flex-1 bg-[#631A86] hover:bg-[#521370] text-white">
            {isVerifying ? <><RefreshCw className="w-4 h-4 mr-2 animate-spin" />Verifying...</> : <><ShieldCheck className="w-4 h-4 mr-2" />Verify Ticket</>}
          </Button>
          <Button variant="outline" title="Paste from clipboard" onClick={async () => { try { const text = await navigator.clipboard.readText(); if (text) { setManualCodeInput(text); onVerify(text); } } catch { alert('Please grant clipboard permission or paste manually.'); } }}>Paste</Button>
        </div>
      </div>
    )}

    {activeTab === 'search' && (
      <div className="bg-white p-5 rounded-2xl border border-[#E8DDD7] shadow-xs flex flex-col gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#756366] mb-1.5">Search Registered Attendees</label>
          <div className="relative">
            <Search className="w-4 h-4 text-[#756366] absolute left-3.5 top-3.5" />
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Type attendee full name or email..." className="w-full py-3 pl-10 pr-4 text-sm bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#631A86]" />
            {isSearchingAttendees && <RefreshCw className="w-4 h-4 text-[#A2666F] absolute right-3.5 top-3.5 animate-spin" />}
          </div>
        </div>
        <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
          {searchResults.length > 0 ? searchResults.map((item) => (
            <div key={item.id} onClick={() => onVerify(item.ticketCode || item.name)} className="p-3 bg-[#FAF7F5] hover:bg-[#F4EFEB] rounded-xl border border-[#E8DDD7] cursor-pointer transition-colors flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#631A86] text-white flex items-center justify-center font-bold text-xs">{item.name.charAt(0)}</div>
                <div><div className="text-sm font-bold text-[#2D1F23]">{item.name}</div><div className="text-xs text-[#756366]">{item.email}</div></div>
              </div>
              <div className="flex items-center gap-2">
                {item.isCheckedIn
                  ? <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">Checked In</span>
                  : <span className="text-[11px] font-bold text-blue-800 bg-blue-100 px-2.5 py-0.5 rounded-full">{item.ticketCode || 'Registered'}</span>}
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>
            </div>
          )) : searchQuery.trim() && !isSearchingAttendees ? (
            <div className="text-center py-6 text-xs text-[#756366]">No registered attendee found matching "{searchQuery}"</div>
          ) : (
            <div className="text-center py-6 text-xs text-[#756366]">Start typing to search registered attendees for this event.</div>
          )}
        </div>
      </div>
    )}
  </div>
);

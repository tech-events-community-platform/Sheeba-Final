import React from 'react';
import { Plus, Trash2 } from 'lucide-react';

interface EventLogisticsTogglesProps {
  requiresApproval: boolean;
  setRequiresApproval: (v: boolean) => void;
  requiresScanners: boolean;
  setRequiresScanners: (v: boolean) => void;
  scannerEmails: string[];
  onAddScannerEmail: () => void;
  onUpdateScannerEmail: (idx: number, val: string) => void;
  onRemoveScannerEmail: (idx: number) => void;
  requestExhibitors: boolean;
  setRequestExhibitors: (v: boolean) => void;
}

const ToggleSwitch: React.FC<{ checked: boolean; onChange: (v: boolean) => void }> = ({ checked, onChange }) => (
  <label className="relative inline-flex items-center cursor-pointer">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="sr-only peer" />
    <div className="w-10 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#63474D]" />
  </label>
);

export const EventLogisticsToggles: React.FC<EventLogisticsTogglesProps> = ({
  requiresApproval, setRequiresApproval, requiresScanners, setRequiresScanners,
  scannerEmails, onAddScannerEmail, onUpdateScannerEmail, onRemoveScannerEmail,
  requestExhibitors, setRequestExhibitors,
}) => (
  <>
    <div className="pt-3 border-t border-[#E8DDD7] flex items-center justify-between">
      <div>
        <span className="text-xs font-bold text-[#2D1F23] block">Require Organizer Approval</span>
        <span className="text-[11px] text-[#756366] block mt-0.5">Review attendee submissions before approving them and issuing ticket passes.</span>
      </div>
      <ToggleSwitch checked={requiresApproval} onChange={setRequiresApproval} />
    </div>

    <div className="pt-3 border-t border-[#E8DDD7]">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-[#2D1F23] block">Do you need event scanners?</span>
          <span className="text-[11px] text-[#756366] block mt-0.5">Enable this option if you want to assign people to manage QR code scanning and attendee check-in at your event.</span>
        </div>
        <ToggleSwitch checked={requiresScanners} onChange={setRequiresScanners} />
      </div>

      {requiresScanners && (
        <div className="mt-4 pt-3 border-t border-[#E8DDD7]/60 space-y-3 animate-fade-in bg-[#FAF7F5] p-3.5 rounded-2xl border border-[#E8DDD7]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#2D1F23]">Assign Scanner Email Addresses</span>
            <button type="button" onClick={onAddScannerEmail} className="inline-flex items-center gap-1 text-[11px] font-bold text-[#63474D] hover:text-[#2D1F23] cursor-pointer">
              <Plus className="w-3.5 h-3.5" />Add Scanner
            </button>
          </div>
          <div className="space-y-2">
            {scannerEmails.map((email, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input type="email" value={email} onChange={(e) => onUpdateScannerEmail(idx, e.target.value)} placeholder={`scanner${idx + 1}@example.com`} className="flex-1 text-xs px-3 py-2 bg-white border border-[#E8DDD7] rounded-xl focus:outline-none focus:border-[#63474D]" />
                {scannerEmails.length > 1 && (
                  <button type="button" onClick={() => onRemoveScannerEmail(idx)} className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition cursor-pointer" title="Remove scanner">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[#756366] italic">💡 Invitations with login instructions and credentials will be sent automatically when you create this event.</p>
        </div>
      )}

      <div className="flex items-center justify-between gap-4 pt-4 border-t border-[#E8DDD7]/60">
        <div>
          <span className="text-xs font-bold text-[#2D1F23] block">Request / Enable Exhibitors for this event?</span>
          <span className="text-[11px] text-[#756366] block mt-0.5">Allow exhibitors and vendors to discover this event on Explore Events and submit booth exhibition requests.</span>
        </div>
        <ToggleSwitch checked={requestExhibitors} onChange={setRequestExhibitors} />
      </div>
    </div>
  </>
);

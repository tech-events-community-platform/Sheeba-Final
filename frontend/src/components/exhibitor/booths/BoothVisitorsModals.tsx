import React from 'react';
import { AlertCircle, CheckCircle2, FileSpreadsheet, Plus, RefreshCw, Users, X } from 'lucide-react';
import { Button } from '../../ui/Button';
import { formatPhoneInput } from '../../../utils/phone';
import type { IExhibitorBooth, IExhibitorBoothVisitor } from '../../../types/exhibitor';
import { BoothVisitorsTable } from './BoothVisitorsTable';

interface BoothVisitorsModalsProps {
  loggingVisitorBooth: IExhibitorBooth | null;
  visitorName: string;
  visitorEmail: string;
  visitorPhone: string;
  visitorNotes: string;
  isSubmittingVisitor: boolean;
  visitorError: string | null;
  visitorSuccess: string | null;
  viewingVisitorsBooth: IExhibitorBooth | null;
  visitorsList: IExhibitorBoothVisitor[];
  isLoadingVisitors: boolean;
  deletingVisitorId: string | null;
  onCloseLogModal: () => void;
  onVisitorNameChange: (val: string) => void;
  onVisitorEmailChange: (val: string) => void;
  onVisitorPhoneChange: (val: string) => void;
  onVisitorNotesChange: (val: string) => void;
  onLogSubmit: (e: React.FormEvent) => void;
  onCloseViewModal: () => void;
  onExportCSV: () => void;
  onDeleteVisitor: (visitorId: string) => void;
}

export const BoothVisitorsModals: React.FC<BoothVisitorsModalsProps> = ({
  loggingVisitorBooth, visitorName, visitorEmail, visitorPhone, visitorNotes, isSubmittingVisitor,
  visitorError, visitorSuccess, viewingVisitorsBooth, visitorsList, isLoadingVisitors, deletingVisitorId,
  onCloseLogModal, onVisitorNameChange, onVisitorEmailChange, onVisitorPhoneChange, onVisitorNotesChange,
  onLogSubmit, onCloseViewModal, onExportCSV, onDeleteVisitor,
}) => (
  <>
    {loggingVisitorBooth && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
        <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-gray-100 relative">
          <button type="button" onClick={onCloseLogModal} className="absolute right-5 top-5 text-gray-400 hover:text-gray-600 cursor-pointer"><X className="w-5 h-5" /></button>
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#63474D] tracking-wider block">Booth Lead Capture</span>
            <h3 className="font-serif font-black text-xl text-[#2D1F23]">Log Booth Visitor</h3>
            <p className="text-xs text-gray-500">Record details of attendees who stop by booth {loggingVisitorBooth.boothNumber || ''} at {loggingVisitorBooth.eventTitle}.</p>
          </div>
          {visitorError && <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 flex items-center gap-2"><AlertCircle className="w-4 h-4 shrink-0 text-red-600" /><span>{visitorError}</span></div>}
          {visitorSuccess && <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" /><span>{visitorSuccess}</span></div>}
          <form onSubmit={onLogSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-bold text-[#2D1F23] mb-1">Visitor Name *</label>
              <input type="text" required placeholder="e.g. Abebe Bikila" value={visitorName} onChange={(e) => onVisitorNameChange(e.target.value)} className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-[#2D1F23] mb-1">Email</label>
                <input type="email" placeholder="visitor@example.com" value={visitorEmail} onChange={(e) => onVisitorEmailChange(e.target.value)} className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
              </div>
              <div>
                <label className="block font-bold text-[#2D1F23] mb-1">Phone</label>
                <input type="tel" maxLength={10} placeholder="0912345678" value={visitorPhone} onChange={(e) => onVisitorPhoneChange(formatPhoneInput(e.target.value))} className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
              </div>
            </div>
            <div>
              <label className="block font-bold text-[#2D1F23] mb-1">Discussion Notes / Product Interests</label>
              <textarea rows={3} placeholder="e.g. Interested in API integration, requested enterprise quote next week." value={visitorNotes} onChange={(e) => onVisitorNotesChange(e.target.value)} className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] resize-none" />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={onCloseLogModal} disabled={isSubmittingVisitor}>Cancel</Button>
              <Button type="submit" variant="primary" size="sm" isLoading={isSubmittingVisitor} disabled={isSubmittingVisitor} icon={<Plus className="w-3.5 h-3.5" />}>Save Visitor</Button>
            </div>
          </form>
        </div>
      </div>
    )}

    {viewingVisitorsBooth && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
        <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-gray-100 relative max-h-[85vh] flex flex-col">
          <button type="button" onClick={onCloseViewModal} className="absolute right-5 top-5 text-gray-400 hover:text-gray-600 cursor-pointer"><X className="w-5 h-5" /></button>
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#63474D] tracking-wider block">Booth Lead Roster</span>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="font-serif font-black text-xl text-[#2D1F23]">Logged Booth Visitors ({visitorsList.length})</h3>
              {visitorsList.length > 0 && (
                <Button variant="outline" size="sm" icon={<FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />} onClick={onExportCSV}>Export CSV</Button>
              )}
            </div>
            <p className="text-xs text-gray-500">{viewingVisitorsBooth.eventTitle} • Booth {viewingVisitorsBooth.boothNumber || 'Unassigned'}</p>
          </div>

          {isLoadingVisitors ? (
            <div className="py-12 text-center space-y-2 text-gray-400 text-xs">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#63474D]" /><p>Loading booth visitors...</p>
            </div>
          ) : visitorsList.length === 0 ? (
            <div className="py-12 text-center space-y-2 text-gray-400 text-xs bg-[#FAF7F5] rounded-2xl border border-gray-100">
              <Users className="w-8 h-8 mx-auto text-gray-300" />
              <p className="font-bold text-gray-600">No visitors logged yet for this booth.</p>
              <p>Click "Log Booth Visitor" to record attendees who stop by.</p>
            </div>
          ) : (
            <BoothVisitorsTable visitors={visitorsList} deletingVisitorId={deletingVisitorId} onDelete={onDeleteVisitor} />
          )}

          <div className="pt-3 border-t border-gray-100 flex justify-end">
            <Button variant="outline" size="sm" onClick={onCloseViewModal}>Close</Button>
          </div>
        </div>
      </div>
    )}
  </>
);

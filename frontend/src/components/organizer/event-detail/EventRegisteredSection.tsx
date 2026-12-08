import React from 'react';
import { Check, Clock, Mail, Trash2, UserCheck, X } from 'lucide-react';
import type { Event } from '../../../types/event';
import type { AttendeeRosterItem } from '../../../types/attendance';
import { Button } from '../../ui/Button';

interface EventRegisteredSectionProps {
  event: Event;
  rosterLength: number;
  registeredList: AttendeeRosterItem[];
  displayedRegisteredList: AttendeeRosterItem[];
  registeredSearch: string;
  setRegisteredSearch: (q: string) => void;
  approvalTab: 'all' | 'pending' | 'approved' | 'rejected';
  setApprovalTab: (tab: 'all' | 'pending' | 'approved' | 'rejected') => void;
  pendingCount: number;
  approvedCount: number;
  rejectedCount: number;
  selectedRegistrationIds: string[];
  setSelectedRegistrationIds: (ids: string[]) => void;
  isBulkApproving: boolean;
  isDeletingAttendee: boolean;
  approvingId: string | null;
  admittingAttendeeId: string | null;
  resendingEmailId: string | null;
  onOpenAddModal: () => void;
  onSelectAllRegistrations: () => void;
  onToggleRegistration: (id: string) => void;
  onBulkApprove: () => void;
  onBulkDelete: () => void;
  onViewAnswers: (att: AttendeeRosterItem) => void;
  onApprove: (att: AttendeeRosterItem) => void;
  onRequestReject: (att: AttendeeRosterItem) => void;
  onAdmit: (att: AttendeeRosterItem) => void;
  onResendEmail: (att: AttendeeRosterItem) => void;
  onRequestDelete: (att: AttendeeRosterItem) => void;
}

export const EventRegisteredSection: React.FC<EventRegisteredSectionProps> = ({
  event, rosterLength, registeredList, displayedRegisteredList, registeredSearch, setRegisteredSearch,
  approvalTab, setApprovalTab, pendingCount, approvedCount, rejectedCount,
  selectedRegistrationIds, setSelectedRegistrationIds, isBulkApproving, isDeletingAttendee,
  approvingId, admittingAttendeeId, resendingEmailId,
  onOpenAddModal, onSelectAllRegistrations, onToggleRegistration, onBulkApprove, onBulkDelete,
  onViewAnswers, onApprove, onRequestReject, onAdmit, onResendEmail, onRequestDelete,
}) => (
  <div id="registered-list-section" className="space-y-4">
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <h2 className="font-serif font-bold text-xl text-[#2D1F23] shrink-0">Registered List ({registeredList.length})</h2>
        {event.requiresApproval && (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200">Requires Approval</span>
        )}
      </div>
      <div className="w-full sm:max-w-md flex-1">
        <input type="text" placeholder="Search registrants by name or email..." value={registeredSearch} onChange={(e) => setRegisteredSearch(e.target.value)} className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
      </div>
      <Button onClick={onOpenAddModal} variant="primary" size="sm" className="shrink-0">Add User Manually</Button>
    </div>

    {event.requiresApproval && (
      <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 pb-2">
        {[
          { id: 'all', label: 'All Registrants', count: registeredList.length },
          { id: 'pending', label: 'Pending Review', count: pendingCount, highlight: pendingCount > 0 },
          { id: 'approved', label: 'Approved', count: approvedCount },
          { id: 'rejected', label: 'Declined', count: rejectedCount },
        ].map((tab) => (
          <button key={tab.id} type="button" onClick={() => setApprovalTab(tab.id as any)} className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${approvalTab === tab.id ? 'bg-[#63474D] text-white shadow-2xs' : tab.highlight ? 'bg-amber-100 text-amber-900 hover:bg-amber-200' : 'bg-[#FAF7F5] text-[#756366] hover:text-[#2D1F23]'}`}>
            <span>{tab.label}</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${approvalTab === tab.id ? 'bg-white/20 text-white' : tab.highlight ? 'bg-amber-200 text-amber-900' : 'bg-black/5 text-[#756366]'}`}>{tab.count}</span>
          </button>
        ))}
      </div>
    )}

    {selectedRegistrationIds.length > 0 && (
      <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex flex-wrap items-center justify-between gap-3 animate-fade-in shadow-2xs">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-950">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{selectedRegistrationIds.length} application{selectedRegistrationIds.length === 1 ? '' : 's'} selected</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="primary" size="sm" disabled={isBulkApproving || isDeletingAttendee} onClick={onBulkApprove} className="bg-emerald-600 hover:bg-emerald-700 text-white border-none" icon={<Check className="w-3.5 h-3.5" />}>
            {isBulkApproving ? 'Approving...' : `Approve Selected (${selectedRegistrationIds.length})`}
          </Button>
          <Button variant="outline" size="sm" disabled={isBulkApproving || isDeletingAttendee} onClick={onBulkDelete} className="border-red-200 text-red-600 hover:bg-red-50 bg-white" icon={<Trash2 className="w-3.5 h-3.5 text-red-600" />}>
            {isDeletingAttendee ? 'Deleting...' : `Delete Selected (${selectedRegistrationIds.length})`}
          </Button>
          <button type="button" onClick={() => setSelectedRegistrationIds([])} className="px-2 py-1 text-xs text-gray-500 hover:text-black cursor-pointer font-medium">Deselect</button>
        </div>
      </div>
    )}

    {displayedRegisteredList.length === 0 ? (
      <div className="py-8 text-center text-xs text-gray-400">
        {rosterLength === 0 ? 'No registrations received yet.' : approvalTab === 'pending' ? 'No pending applications to review.' : 'No registrants match your search filter.'}
      </div>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-gray-200 text-gray-600 font-bold uppercase text-[10px]">
            <tr>
              <th className="py-3 px-2 w-8"><input type="checkbox" checked={displayedRegisteredList.length > 0 && displayedRegisteredList.every((att) => selectedRegistrationIds.includes(att.registrationId || att.id))} onChange={onSelectAllRegistrations} className="rounded border-gray-300 text-[#63474D] focus:ring-[#63474D] cursor-pointer" title="Select all" /></th>
              <th className="py-3 px-2">Attendee Name & Email</th>
              <th className="py-3 px-2">Registration Date</th>
              <th className="py-3 px-2">Status</th>
              <th className="py-3 px-2">Registration Answers</th>
              <th className="py-3 px-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {displayedRegisteredList.map((att) => {
              const regKey = att.registrationId || att.id;
              const isCheckedIn = att.status === 'Checked in' || att.badges?.includes('attended');
              const isPending = att.approvalStatus === 'pending';
              const isRejected = att.approvalStatus === 'rejected';
              return (
                <tr key={att.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="py-3.5 px-2"><input type="checkbox" checked={selectedRegistrationIds.includes(regKey)} onChange={() => onToggleRegistration(regKey)} className="rounded border-gray-300 text-[#63474D] focus:ring-[#63474D] cursor-pointer" /></td>
                  <td className="py-3.5 px-2">
                    <p className="font-bold text-[#2D1F23]">{att.name}</p>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <p className="text-[11px] text-gray-500">{att.email}</p>
                      {att.notificationStatus === 'failed' && <span className="inline-flex items-center gap-0.5 text-[9px] font-semibold text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded" title={att.notificationError || 'Email delivery failed'}>Email failed</span>}
                      {att.notificationStatus === 'pending' && <span className="inline-flex items-center gap-0.5 text-[9px] font-medium text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded" title="Email delivery in background queue">Email queued</span>}
                    </div>
                  </td>
                  <td className="py-3.5 px-2 text-gray-600 font-mono text-[11px]">{att.registrationDate}</td>
                  <td className="py-3.5 px-2">
                    {isPending ? (
                      <button type="button" onClick={() => onViewAnswers(att)} className="text-left cursor-pointer hover:underline focus:outline-none transition-colors" title="Click to view submitted questionnaire responses">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full"><Clock className="w-3 h-3 text-amber-600" />Pending Review</span>
                      </button>
                    ) : isRejected ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-700 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full"><X className="w-3 h-3 text-red-600" />Declined</span>
                    ) : (
                      <button type="button" onClick={() => onViewAnswers(att)} className="text-left cursor-pointer hover:underline focus:outline-none transition-colors" title="Click to view answers to questions">
                        <span className={`font-semibold ${isCheckedIn ? 'text-[#2A7B5F]' : 'text-[#63474D]'}`}>{isCheckedIn ? 'Checked in' : 'Approved'}</span>
                      </button>
                    )}
                  </td>
                  <td className="py-3.5 px-2 max-w-xs truncate text-gray-600">
                    {att.answers && Object.keys(att.answers).length > 0 ? (
                      <button type="button" onClick={() => onViewAnswers(att)} className="text-left text-gray-600 hover:text-[#63474D] hover:underline truncate block max-w-xs cursor-pointer" title="Click to view all answers">
                        {Object.entries(att.answers).map(([, a], qIdx) => `Q${qIdx + 1}: ${a}`).join('; ')}
                      </button>
                    ) : <span className="text-gray-400 italic">None</span>}
                  </td>
                  <td className="py-3.5 px-2 text-right">
                    {isPending ? (
                      <div className="flex items-center justify-end gap-1.5">
                        <button type="button" onClick={() => onViewAnswers(att)} className="px-2.5 py-1.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 text-xs font-medium cursor-pointer">Answers</button>
                        <button type="button" onClick={() => onApprove(att)} disabled={approvingId === regKey} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs transition-all cursor-pointer disabled:opacity-50"><Check className="w-3.5 h-3.5" /><span>{approvingId === regKey ? 'Approving...' : 'Approve'}</span></button>
                        <button type="button" onClick={() => onRequestReject(att)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-all cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                      </div>
                    ) : isRejected ? (
                      <div className="flex items-center justify-end gap-1.5">
                        <button type="button" onClick={() => onApprove(att)} disabled={approvingId === regKey} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-gray-100 hover:bg-emerald-50 hover:text-emerald-700 text-gray-700 text-xs font-medium transition-all cursor-pointer" title="Re-approve application"><Check className="w-3.5 h-3.5" /><span>Re-approve</span></button>
                        <button type="button" onClick={() => onRequestDelete(att)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer" title="Remove record"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-end gap-2">
                        {isCheckedIn ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-xl"><Check className="w-3.5 h-3.5 text-emerald-600" /><span>Admitted</span></span>
                        ) : (
                          <button type="button" onClick={() => onAdmit(att)} disabled={admittingAttendeeId === (att.attendeeId || att.id)} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-2xs transition-all cursor-pointer" title={`Admit ${att.name} to event and mark as attended`}>
                            <UserCheck className="w-3.5 h-3.5" /><span>{admittingAttendeeId === (att.attendeeId || att.id) ? 'Admitting...' : 'Admit'}</span>
                          </button>
                        )}
                        <button type="button" onClick={() => onResendEmail(att)} disabled={resendingEmailId === regKey} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:text-[#63474D] hover:bg-gray-100 rounded-xl transition-colors cursor-pointer" title={`Resend registration email to ${att.email}`}>
                          <Mail className="w-3.5 h-3.5 text-[#63474D]" /><span>{resendingEmailId === regKey ? 'Sending...' : 'Resend Email'}</span>
                        </button>
                        <button type="button" onClick={() => onRequestDelete(att)} className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer" title={`Remove ${att.name} from event`}>
                          <Trash2 className="w-3.5 h-3.5" /><span>Remove</span>
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    )}
  </div>
);

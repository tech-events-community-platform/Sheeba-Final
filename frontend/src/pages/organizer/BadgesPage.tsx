import React from 'react';
import { useParams } from 'react-router-dom';
import { Award, CheckSquare, Filter, Search, X } from 'lucide-react';
import { api } from '../../services/api';
import { Button } from '../../components/ui/Button';
import { useBadgesPage } from '../../components/organizer/badges/useBadgesPage';
import { BadgesHoldersTable } from '../../components/organizer/badges/BadgesHoldersTable';
import { ApproveBadgeModal } from '../../components/organizer/badges/ApproveBadgeModal';

export const BadgesPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const b = useBadgesPage(id);

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-24">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#63474D] block mb-0.5">Badge Issuance</span>
          <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#2D1F23]">Approve Badges</h1>
        </div>
        {b.events.length > 0 && (
          <div className="min-w-64">
            <label className="text-sm font-extrabold uppercase tracking-wider text-[#2D1F23] block mb-1">SELECT EVENT</label>
            <select value={b.selectedEventId} onChange={(e) => b.handleSelectEvent(e.target.value)} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs font-bold text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] cursor-pointer">
              {b.events.map((e) => {
                const status = api.getEventTimeStatus(e);
                return (
                  <option key={e.id} value={e.id}>
                    {status === 'ongoing' ? '🔴 [ONGOING] ' : status === 'upcoming' ? '⏳ [UPCOMING] ' : '📁 [PAST] '}
                    {e.title} ({e.date})
                  </option>
                );
              })}
            </select>
          </div>
        )}
      </div>

      {b.successToast && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-2xs animate-fade-in">
          <div className="flex items-center gap-2"><img src="/tick.webp" alt="Success" className="w-4 h-4 object-contain shrink-0" /><span>{b.successToast}</span></div>
          <button type="button" onClick={() => b.setSuccessToast(null)} className="p-1"><X className="w-4 h-4" /></button>
        </div>
      )}

      {b.currentEvent && (
        <div className="bg-[#63474D] text-white p-5 rounded-3xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-serif text-lg font-bold text-white truncate max-w-lg">{b.currentEvent.title}</h2>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#E8DDD7]">
              <span className="flex items-center gap-1"><img src="/calendar.webp" alt="Calendar" className="w-3.5 h-3.5 object-contain shrink-0" />{b.currentEvent.date}</span>
              <span className="flex items-center gap-1"><img src="/location.webp" alt="Location" className="w-3.5 h-3.5 object-contain shrink-0" />{b.currentEvent.location}</span>
            </div>
          </div>
          <div className="text-center sm:text-right shrink-0">
            <span className="text-[11px] font-bold uppercase text-[#FFA686] block tracking-wider">Verified Attendees</span>
            <span className="text-2xl font-serif font-black text-white">{b.attendedAttendees.length}</span>
          </div>
        </div>
      )}

      <div className="space-y-3 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search attended people by name or email..." value={b.searchQuery} onChange={(e) => b.setSearchQuery(e.target.value)} className="w-full pl-10 pr-8 py-2 bg-white border border-gray-200 rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
            {b.searchQuery && <button type="button" onClick={() => b.setSearchQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-gray-400 hover:text-gray-600"><X className="w-3.5 h-3.5" /></button>}
          </div>
          <div className="flex items-center flex-wrap gap-2">
            {b.attendedAttendees.length > 0 && (
              <button type="button" onClick={b.isAllTotalSelected ? b.handleDeselectAll : b.handleSelectAllTotalUsers} className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer ${b.isAllTotalSelected ? 'bg-[#63474D] text-white hover:bg-[#523a3f]' : 'bg-white border border-[#E8DDD7] text-[#2D1F23] hover:bg-[#FAF7F5]'}`} title="Select every attended attendee for this event">
                <CheckSquare className="w-3.5 h-3.5 text-[#FFA686]" />
                <span>{b.isAllTotalSelected ? `Deselect All (${b.attendedAttendees.length})` : `Select All Users (${b.attendedAttendees.length})`}</span>
              </button>
            )}
            {b.selectedIds.length > 0 && (
              <Button onClick={b.openBulkAwardModal} variant="accent" size="sm" icon={<Award className="w-4 h-4" />} className="cursor-pointer">Approve Badges ({b.selectedIds.length})</Button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1 shrink-0 mr-1"><Filter className="w-3 h-3" /> Filter:</span>
          {[
            { id: 'all', label: `All Attended (${b.attendedAttendees.length})` },
            { id: 'needs-participant', label: `Needs Participant (${b.attendedAttendees.filter((a) => !(a.badges || []).includes('participant')).length})` },
            { id: 'needs-winner', label: `Needs Winner (${b.attendedAttendees.filter((a) => !(a.badges || []).includes('winner')).length})` },
            { id: 'needs-speaker', label: `Needs Speaker (${b.attendedAttendees.filter((a) => !(a.badges || []).includes('speaker')).length})` },
          ].map((tab) => (
            <button key={tab.id} type="button" onClick={() => b.setBadgeFilter(tab.id as any)} className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${b.badgeFilter === tab.id ? 'bg-[#63474D] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {tab.label}
            </button>
          ))}
        </div>

        {b.selectedIds.length > 0 && (
          <div className="p-3 bg-[#FAF7F5] border border-[#E8DDD7] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs animate-fade-in">
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-lg bg-[#63474D] text-white flex items-center justify-center text-xs font-bold">{b.selectedIds.length}</span>
              <span className="text-xs font-bold text-[#2D1F23]">{b.selectedIds.length} of {b.attendedAttendees.length} attendees selected</span>
              {b.selectedIds.length < b.attendedAttendees.length && <button type="button" onClick={b.handleSelectAllTotalUsers} className="text-xs font-bold text-[#63474D] hover:underline cursor-pointer">Select all {b.attendedAttendees.length}</button>}
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={b.handleDeselectAll} className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-white cursor-pointer">Clear Selection</button>
              <Button onClick={b.openBulkAwardModal} variant="accent" size="sm" icon={<Award className="w-4 h-4" />} className="cursor-pointer">Approve Badge for {b.selectedIds.length} User{b.selectedIds.length === 1 ? '' : 's'}</Button>
            </div>
          </div>
        )}
      </div>

      <BadgesHoldersTable
        loading={b.loading} filteredHolders={b.filteredHolders} selectedIds={b.selectedIds}
        isAllFilteredSelected={b.isAllFilteredSelected} isPartiallySelected={b.isPartiallySelected}
        onToggleSelectAllFiltered={b.toggleSelectAllFiltered} onToggleSelectAttendee={b.toggleSelectAttendee}
        onOpenSingleAwardModal={b.openSingleAwardModal}
      />

      <ApproveBadgeModal
        isOpen={b.isModalOpen} modalMode={b.modalMode} selectedCount={b.selectedIds.length}
        targetAttendee={b.targetAttendee} selectedAttendeesList={b.selectedAttendeesList} currentEvent={b.currentEvent}
        selectedBadgeCode={b.selectedBadgeCode} setSelectedBadgeCode={b.setSelectedBadgeCode}
        organizerNote={b.organizerNote} setOrganizerNote={b.setOrganizerNote} modalError={b.modalError}
        isSubmittingAward={b.isSubmittingAward} onClose={() => b.setIsModalOpen(false)} onConfirm={b.handleConfirmAward}
      />
    </div>
  );
};

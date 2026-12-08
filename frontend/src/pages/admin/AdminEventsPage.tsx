import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, HandCoins, PlusCircle, RefreshCw, ShieldAlert } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useAdminEvents } from '../../components/admin/events/useAdminEvents';
import { AdminPlatformEventsTab } from '../../components/admin/events/AdminPlatformEventsTab';
import { AdminPlatformPitchesTab } from '../../components/admin/events/AdminPlatformPitchesTab';
import { TakeDownPitchModal } from '../../components/admin/events/TakeDownPitchModal';

export const AdminEventsPage: React.FC = () => {
  const e = useAdminEvents();

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#2D1F23]">Platform Events & Marketplace Oversight</h1>
          <p className="text-xs text-[#756366]">Manage live events and moderate sponsorship marketplace proposals across Sheeba.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/admin/moderation">
            <Button variant="outline" icon={<ShieldAlert className="w-4 h-4 text-rose-600" />}>Content Moderation</Button>
          </Link>
          {e.activeTab === 'pitches' ? (
            <button
              type="button"
              onClick={e.fetchPitches}
              disabled={e.pitchesLoading}
              className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 flex items-center gap-1.5 shadow-2xs cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${e.pitchesLoading ? 'animate-spin' : ''}`} />
              <span>Refresh Pitches</span>
            </button>
          ) : (
            <Link to="/organizer/events/create">
              <Button variant="primary" icon={<PlusCircle className="w-4 h-4" />}>Create Platform Event</Button>
            </Link>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 p-1 bg-stone-100 rounded-2xl w-fit">
        <button
          type="button"
          onClick={() => { e.setActiveTab('events'); e.setSearchQuery(''); }}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            e.activeTab === 'events' ? 'bg-white text-[#2D1F23] shadow-xs' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" /><span>Platform Events ({e.events.length})</span>
        </button>
        <button
          type="button"
          onClick={() => { e.setActiveTab('pitches'); e.setSearchQuery(''); }}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            e.activeTab === 'pitches' ? 'bg-white text-[#63474D] shadow-xs' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <HandCoins className="w-3.5 h-3.5" /><span>Sponsorship Pitches ({e.pitches.length})</span>
        </button>
      </div>

      {e.feedbackMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /><span>{e.feedbackMessage}</span>
          </div>
          <button type="button" onClick={() => e.setFeedbackMessage(null)} className="text-emerald-700 hover:text-emerald-900 cursor-pointer">✕</button>
        </div>
      )}

      {e.activeTab === 'events' ? (
        <AdminPlatformEventsTab
          events={e.filteredEvents}
          searchQuery={e.searchQuery}
          statusFilter={e.statusFilter}
          onSearchChange={e.setSearchQuery}
          onStatusFilterChange={e.setStatusFilter}
        />
      ) : (
        <AdminPlatformPitchesTab
          pitches={e.filteredPitches}
          totalPitchesCount={e.pitches.length}
          pitchesLoading={e.pitchesLoading}
          searchQuery={e.searchQuery}
          pitchCategoryFilter={e.pitchCategoryFilter}
          uniqueCategories={e.uniquePitchCategories}
          onSearchChange={e.setSearchQuery}
          onCategoryFilterChange={e.setPitchCategoryFilter}
          onTakeDown={e.setPitchToTakeDown}
        />
      )}

      <TakeDownPitchModal
        pitch={e.pitchToTakeDown}
        takingDown={e.takingDown}
        onClose={() => e.setPitchToTakeDown(null)}
        onConfirm={e.handleConfirmTakeDown}
      />
    </div>
  );
};

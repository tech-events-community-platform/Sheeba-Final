import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Compass, RefreshCw, Search } from 'lucide-react';
import {
  SPONSOR_EXPLORE_CATEGORIES,
  useSponsorExplore,
} from '../../components/sponsor/explore/useSponsorExplore';
import { SponsorExploreRowCard } from '../../components/sponsor/explore/SponsorExploreRowCard';
import { TakeDownPitchModal } from '../../components/sponsor/explore/TakeDownPitchModal';

export const SponsorExplorePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    isAdmin,
    loading,
    refreshing,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    feedbackMessage,
    setFeedbackMessage,
    pitchToTakeDown,
    setPitchToTakeDown,
    takingDown,
    categoryCounts,
    displayedApplications,
    loadApplications,
    handleSearch,
    handleConfirmTakeDown,
  } = useSponsorExplore();

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {feedbackMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{feedbackMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-[#2D1F23] via-[#4A3238] to-[#63474D] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-60 h-60 bg-[#FFA686]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="absolute top-6 right-6 z-10">
          <button
            type="button"
            disabled={refreshing || loading}
            onClick={() => loadApplications(searchQuery, true)}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-xs transition-colors flex items-center gap-2 cursor-pointer shadow-xs"
            title="Refresh marketplace pitches"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>

        <div className="relative z-10 max-w-3xl">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-white tracking-tight">
            Discover Upcoming Events Seeking Backing
          </h1>
          <p className="text-white/80 text-sm sm:text-base mt-2 leading-relaxed">
            Browse proposed and upcoming events from trusted organizers across Ethiopia. Support initiatives aligned with your brand, review comprehensive pitch concepts, and reach out directly to coordinate.
          </p>

          <form onSubmit={handleSearch} className="mt-6 flex flex-col sm:flex-row gap-2 max-w-xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by event title, location, or audience..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white/15 backdrop-blur-md text-white placeholder-white/60 text-sm rounded-xl border border-white/20 focus:outline-none focus:bg-white/25 transition-all"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-[#FFA686] hover:bg-[#ff956e] text-[#2D1F23] font-bold text-sm rounded-xl transition-all shadow-md cursor-pointer shrink-0"
            >
              Search Pitches
            </button>
          </form>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {SPONSOR_EXPLORE_CATEGORIES.map((cat) => {
          const count = categoryCounts[cat] || 0;
          const isEnabled = cat === 'All Categories' || count > 0;
          const isSelected = selectedCategory === cat;

          if (!isEnabled) {
            return (
              <button
                key={cat}
                type="button"
                disabled={true}
                title="No active event pitches currently match this category"
                className="px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap bg-stone-100/70 text-stone-400 border border-stone-200/60 opacity-50 cursor-not-allowed flex items-center gap-1.5 select-none"
              >
                <span>{cat}</span>
                <span className="text-[10px] opacity-60">0</span>
              </button>
            );
          }

          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-[#63474D] text-white shadow-sm'
                  : 'bg-white text-gray-700 hover:bg-stone-100 border border-gray-200'
              }`}
            >
              <span>{cat}</span>
              {count > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Applications List */}
      {loading ? (
        <div className="p-12 text-center text-gray-500 bg-white rounded-3xl border border-gray-100">
          <div className="animate-spin w-8 h-8 border-3 border-[#63474D] border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-sm font-medium">Loading sponsorship opportunities...</p>
        </div>
      ) : displayedApplications.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-gray-300 space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-stone-100 text-gray-400 flex items-center justify-center mx-auto mb-2">
            <Compass className="w-7 h-7" />
          </div>
          <h3 className="font-serif text-lg font-bold text-gray-900">No events found in this view</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            {selectedCategory !== 'All Categories'
              ? `There are currently no proposals under "${selectedCategory}".`
              : 'No event applications found matching your query.'}
          </p>
          {selectedCategory !== 'All Categories' && (
            <button
              type="button"
              onClick={() => setSelectedCategory('All Categories')}
              className="px-4 py-2 bg-[#63474D] text-white text-xs font-bold rounded-xl shadow-xs hover:bg-[#523a3f] cursor-pointer"
            >
              View All Categories
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {displayedApplications.map((app) => (
            <SponsorExploreRowCard
              key={app.id}
              app={app}
              isAdmin={isAdmin}
              onSelect={(id) => navigate(`/sponsor/applications/${id}`)}
              onTakeDown={setPitchToTakeDown}
            />
          ))}
        </div>
      )}

      <TakeDownPitchModal
        pitchToTakeDown={pitchToTakeDown}
        takingDown={takingDown}
        onClose={() => setPitchToTakeDown(null)}
        onConfirm={handleConfirmTakeDown}
      />
    </div>
  );
};

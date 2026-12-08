import React from 'react';
import {
  AlertCircle,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Target,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { RecommendationCard } from '../../components/sponsor/recommendations/RecommendationCard';
import { TunePreferencesModal } from '../../components/sponsor/recommendations/TunePreferencesModal';
import {
  AVAILABLE_OBJECTIVES,
  useSponsorRecommendations,
} from '../../components/sponsor/recommendations/useSponsorRecommendations';

export const SponsorRecommendationsSection: React.FC = () => {
  const {
    recommendations,
    loading,
    error,
    isModalOpen,
    setIsModalOpen,
    savingPrefs,
    tuningPrefs,
    setTuningPrefs,
    expandedBreakdowns,
    selectedObjectiveFilter,
    fetchRecommendations,
    handleObjectiveTabChange,
    toggleBreakdown,
    handleSavePreferences,
  } = useSponsorRecommendations();

  return (
    <div className="space-y-6">
      {/* 1. Header Bar with AI Badge & Tune Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-white via-[#FAF7F5] to-white p-6 rounded-3xl border border-[#E8DDD7] shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#63474D]/10 text-[#63474D] text-xs font-bold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5 text-[#FFA686]" />
              AI Match Intelligence
            </span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs font-medium text-gray-500">
              Personalized for your organization
            </span>
          </div>

          <h2 className="font-serif text-2xl font-bold text-[#2D1F23]">
            Top Recommended Events for Your Brand
          </h2>

          <p className="text-xs text-gray-500 max-w-2xl leading-relaxed">
            Algorithmic recommendations powered by verified attendee turnout, registered skillsets, and your corporate sponsorship objectives.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
          <Button
            size="sm"
            variant="outline"
            icon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
            onClick={() => fetchRecommendations(selectedObjectiveFilter)}
            disabled={loading}
          >
            Refresh
          </Button>

          <Button
            size="sm"
            variant="secondary"
            icon={<SlidersHorizontal className="w-3.5 h-3.5" />}
            onClick={() => setIsModalOpen(true)}
          >
            Tune Preferences
          </Button>
        </div>
      </div>

      {/* 2. Objective Quick Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs no-scrollbar">
        <button
          onClick={() => handleObjectiveTabChange('all')}
          className={`px-3.5 py-1.5 rounded-full font-medium transition-all shrink-0 ${
            selectedObjectiveFilter === 'all'
              ? 'bg-[#63474D] text-white shadow-xs'
              : 'bg-white text-gray-600 border border-[#E8DDD7] hover:border-[#63474D]/40'
          }`}
        >
          All Recommendations
        </button>

        {AVAILABLE_OBJECTIVES.map((obj) => {
          const Icon = obj.icon;
          const isActive = selectedObjectiveFilter === obj.id;
          return (
            <button
              key={obj.id}
              onClick={() => handleObjectiveTabChange(obj.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-medium transition-all shrink-0 ${
                isActive
                  ? 'bg-[#63474D] text-white shadow-xs'
                  : 'bg-white text-gray-600 border border-[#E8DDD7] hover:border-[#63474D]/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{obj.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="p-6 rounded-3xl bg-white border border-[#E8DDD7] shadow-xs space-y-4 animate-pulse"
            >
              <div className="flex items-center justify-between">
                <div className="h-6 w-32 bg-gray-200 rounded-full" />
                <div className="h-6 w-20 bg-gray-200 rounded-full" />
              </div>
              <div className="h-5 w-3/4 bg-gray-200 rounded-md" />
              <div className="h-4 w-1/2 bg-gray-100 rounded-md" />
              <div className="h-16 w-full bg-[#FAF7F5] rounded-xl" />
            </div>
          ))}
        </div>
      )}

      {/* 4. Error Display */}
      {!loading && error && (
        <div className="p-6 rounded-2xl bg-red-50 border border-red-200 text-red-700 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-semibold text-sm">Failed to Load Recommendations</h4>
            <p className="text-xs">{error}</p>
            <button
              onClick={() => fetchRecommendations()}
              className="text-xs underline font-semibold mt-2 hover:text-red-900"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* 5. Empty State */}
      {!loading && !error && recommendations.length === 0 && (
        <div className="bg-white border border-[#E8DDD7] rounded-3xl p-8 sm:p-12 text-center space-y-4 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-[#63474D]/10 text-[#63474D] flex items-center justify-center mx-auto">
            <Target className="w-7 h-7" />
          </div>
          <div className="max-w-md mx-auto space-y-2">
            <h3 className="font-serif font-bold text-lg text-[#2D1F23]">
              No Matching Events Found
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              We couldn&apos;t find upcoming events matching your exact filters right now. Try broadening your target interests or event types in your preference settings.
            </p>
          </div>
          <div className="pt-2">
            <Button
              size="sm"
              variant="outline"
              icon={<SlidersHorizontal className="w-3.5 h-3.5" />}
              onClick={() => setIsModalOpen(true)}
            >
              Adjust Preferences
            </Button>
          </div>
        </div>
      )}

      {/* 6. Ranked List of Top 10 Events */}
      {!loading && !error && recommendations.length > 0 && (
        <div className="space-y-4">
          {recommendations.map((item, index) => (
            <RecommendationCard
              key={item.event.id}
              item={item}
              rank={index + 1}
              isExpanded={Boolean(expandedBreakdowns[item.event.id])}
              onToggleBreakdown={toggleBreakdown}
            />
          ))}
        </div>
      )}

      {/* 7. Tune Preferences Modal */}
      <TunePreferencesModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        tuningPrefs={tuningPrefs}
        setTuningPrefs={setTuningPrefs}
        savingPrefs={savingPrefs}
        onSubmit={handleSavePreferences}
      />
    </div>
  );
};

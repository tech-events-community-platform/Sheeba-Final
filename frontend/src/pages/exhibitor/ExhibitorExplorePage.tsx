import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Check, RotateCcw, Store, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useExhibitorExplore } from '../../components/exhibitor/explore/useExhibitorExplore';
import { ExhibitorExploreHero } from '../../components/exhibitor/explore/ExhibitorExploreHero';
import { ExhibitorCallCard } from '../../components/exhibitor/explore/ExhibitorCallCard';
import { ExhibitorAuthPromptModal } from '../../components/exhibitor/explore/ExhibitorAuthPromptModal';
import { ExhibitorApplyModal } from '../../components/exhibitor/explore/ExhibitorApplyModal';
import { ExhibitorAppSubmittedModal } from '../../components/exhibitor/explore/ExhibitorAppSubmittedModal';

export const ExhibitorExplorePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const ex = useExhibitorExplore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 animate-fade-in pb-16">
      {ex.successToast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 max-w-md w-full px-4 animate-fade-in">
          <div className="bg-[#2D1F23] text-white px-4.5 py-3 rounded-2xl shadow-2xl border border-emerald-500/40 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs font-medium">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" /><span>{ex.successToast}</span>
            </div>
            <button type="button" onClick={() => ex.setSuccessToast(null)} className="text-gray-400 hover:text-white cursor-pointer"><X className="w-4 h-4" /></button>
          </div>
        </div>
      )}

      <ExhibitorExploreHero
        search={ex.search}
        selectedCategory={ex.selectedCategory}
        onSearchChange={ex.setSearch}
        onSearchSubmit={(e) => { e.preventDefault(); ex.fetchCalls(); }}
        onSelectCategory={ex.setSelectedCategory}
        onClearFilters={ex.handleClearFilters}
      />

      {ex.loading && (
        <div className="py-20 text-center space-y-3">
          <div className="w-8 h-8 border-3 border-[#63474D] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-gray-500 font-medium">Checking open exhibitor opportunities...</p>
        </div>
      )}

      {!ex.loading && ex.error && (
        <div className="bg-white border border-red-200 rounded-3xl p-10 text-center space-y-4 max-w-md mx-auto shadow-xs">
          <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center mx-auto text-red-600"><AlertCircle className="w-6 h-6" /></div>
          <div className="space-y-1">
            <h3 className="font-serif font-bold text-base text-[#2D1F23]">Failed to Load Opportunities</h3>
            <p className="text-xs text-gray-500 leading-relaxed">{ex.error}</p>
          </div>
          <Button variant="primary" size="sm" onClick={ex.fetchCalls} icon={<RotateCcw className="w-3.5 h-3.5" />}>Retry</Button>
        </div>
      )}

      {!ex.loading && !ex.error && ex.calls.length === 0 && (
        <div className="bg-white border border-dashed border-[#E8DDD7] rounded-3xl p-12 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-14 h-14 bg-[#FAF7F5] rounded-3xl flex items-center justify-center mx-auto text-[#63474D]"><Store className="w-7 h-7" /></div>
          <div className="space-y-1.5">
            <h3 className="font-serif font-bold text-lg text-[#2D1F23]">No Eligible Exhibitor Calls Open</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              There are currently no events accepting exhibitor applications matching your criteria. Either calls have reached full booth capacity, deadlines have passed, or none are open in this category.
            </p>
          </div>
          {(ex.search || ex.selectedCategory !== 'all') && (
            <Button variant="outline" size="sm" onClick={ex.handleClearFilters}>Clear Search &amp; Filters</Button>
          )}
        </div>
      )}

      {!ex.loading && !ex.error && ex.calls.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ex.calls.map((c) => (
            <ExhibitorCallCard
              key={c.id}
              call={c}
              userBooth={ex.user ? ex.myBooths.find((b) => b.eventId === c.eventId) : null}
              onNavigateBooths={() => navigate('/exhibitor/booths')}
              onApply={ex.handleOpenApplyModal}
            />
          ))}
        </div>
      )}

      <ExhibitorAuthPromptModal
        call={ex.showAuthModal}
        onClose={() => ex.setShowAuthModal(null)}
        onSignIn={(eventId) => navigate('/exhibitor/auth', { state: { returnTo: location.pathname, eventId } })}
      />

      <ExhibitorApplyModal
        applyingCall={ex.applyingCall} isFixedPricing={ex.isFixedPricing} calculatedTotalAmount={ex.calculatedTotalAmount}
        businessName={ex.businessName} category={ex.category} contactName={ex.contactName} contactEmail={ex.contactEmail}
        contactPhone={ex.contactPhone} spaceRequested={ex.spaceRequested} showcaseDescription={ex.showcaseDescription}
        specialRequirements={ex.specialRequirements} questionAnswers={ex.questionAnswers} isSubmitting={ex.isSubmitting}
        modalError={ex.modalError} onClose={() => ex.setApplyingCall(null)} onBusinessNameChange={ex.setBusinessName}
        onCategoryChange={ex.setCategory} onContactNameChange={ex.setContactName} onContactEmailChange={ex.setContactEmail}
        onContactPhoneChange={ex.setContactPhone} onSpaceRequestedChange={ex.setSpaceRequested}
        onShowcaseDescriptionChange={ex.setShowcaseDescription} onSpecialRequirementsChange={ex.setSpecialRequirements}
        onQuestionAnswersChange={ex.setQuestionAnswers} onSubmit={ex.handleSubmitApplication}
      />

      <ExhibitorAppSubmittedModal
        summary={ex.submittedAppSummary}
        onBrowseMore={() => ex.setSubmittedAppSummary(null)}
        onGoToBooths={() => { ex.setSubmittedAppSummary(null); navigate('/exhibitor/booths'); }}
      />
    </div>
  );
};

import React from 'react';
import { AlertCircle, Award, CheckCircle2, Layers, Loader2, Save, ShieldCheck } from 'lucide-react';
import { useSponsorDeliverables } from '../../components/sponsor/deliverables/useSponsorDeliverables';
import { DeliverablesBrandSection } from '../../components/sponsor/deliverables/DeliverablesBrandSection';
import { DeliverablesLogisticsAndRepSection } from '../../components/sponsor/deliverables/DeliverablesLogisticsAndRepSection';

export const SponsorDeliverablesPage: React.FC = () => {
  const {
    loading,
    saving,
    savedSuccess,
    errorMessage,
    deals,
    selectedDealId,
    form,
    setForm,
    currentDeal,
    handleDealSelectionChange,
    handleSave,
  } = useSponsorDeliverables();

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div className="bg-gradient-to-r from-[#2D1F23] via-[#4A3238] to-[#63474D] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-[#FFA686] text-xs font-semibold uppercase tracking-wider mb-3">
            <Award className="w-3.5 h-3.5" />
            Brand Assets & Partnership Profile
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
            Brand Deliverables and Contact
          </h1>
          <p className="text-white/80 text-sm sm:text-base mt-2 leading-relaxed">
            Provide your official brand identity assets, booth requirements, and authorized representative contact. Saved deliverables are persisted in PostgreSQL and automatically shared with event organizers upon sponsorship approval.
          </p>
        </div>
      </div>

      {/* Target Sponsorship Context / Deal Selector */}
      <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#70383D]" />
              <h3 className="text-sm font-bold text-gray-900">Deliverables Scope & Assignment</h3>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Choose whether to manage your master default brand template or deliverables specific to a confirmed sponsorship deal.
            </p>
          </div>

          <div className="w-full sm:w-80">
            <select
              value={selectedDealId}
              onChange={(e) => handleDealSelectionChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-xs sm:text-sm font-medium text-gray-800 focus:border-[#70383D] focus:ring-2 focus:ring-[#70383D]/20 outline-none"
            >
              <option value="">⭐ Master Brand Deliverables Template</option>
              {deals.map((d) => (
                <option key={d.id} value={d.id}>
                  [{d.status}] {d.application?.event_title || 'Event Pitch'} —{' '}
                  {d.package_name || 'Package'}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedDealId && currentDeal && (
          <div className="mt-4 pt-3 border-t border-stone-100 flex flex-wrap items-center gap-3 text-xs text-gray-600">
            <span className="font-semibold text-gray-800">Target Pitch:</span>{' '}
            {currentDeal.application?.event_title || 'Pitch Application'}
            <span className="text-stone-300">•</span>
            <span className="font-semibold text-gray-800">Package:</span>{' '}
            {currentDeal.package_name || 'Custom'}
            <span className="text-stone-300">•</span>
            <span className="font-semibold text-gray-800">Status:</span>
            <span
              className={`px-2 py-0.5 rounded-md font-semibold text-[10px] ${
                currentDeal.status === 'APPROVED'
                  ? 'bg-emerald-100 text-emerald-800'
                  : currentDeal.status === 'PENDING'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-stone-100 text-gray-700'
              }`}
            >
              {currentDeal.status}
            </span>
          </div>
        )}
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-3 shadow-xs animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <div>
            <div className="text-sm font-bold">Deliverables Saved & Persisted Successfully!</div>
            <div className="text-xs text-emerald-700">
              Your assets and representative profile are stored in PostgreSQL and linked to{' '}
              {selectedDealId ? 'this sponsorship deal' : 'your default sponsor profile'}.
            </div>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl flex items-center gap-3 shadow-xs">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <div className="text-sm font-semibold">{errorMessage}</div>
        </div>
      )}

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 bg-white border border-stone-200 rounded-2xl">
          <Loader2 className="w-8 h-8 text-[#70383D] animate-spin" />
          <span className="text-sm text-gray-500 font-medium">
            Loading deliverables from database...
          </span>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          <DeliverablesBrandSection form={form} setForm={setForm} />
          <DeliverablesLogisticsAndRepSection form={form} setForm={setForm} />

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-stone-100 p-5 rounded-2xl border border-stone-200">
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {selectedDealId
                  ? 'Persisting deliverables for selected sponsorship deal in PostgreSQL.'
                  : 'Saving master brand deliverables template in PostgreSQL.'}
              </span>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#63474D] hover:bg-[#4E373C] disabled:bg-[#63474D]/70 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Persisting to Database...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Deliverables & Profile</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

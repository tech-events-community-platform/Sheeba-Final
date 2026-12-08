import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Trash2 } from 'lucide-react';
import { useSponsorApplicationDetail } from '../../components/sponsor/application-detail/useSponsorApplicationDetail';
import { PitchHeaderAndOverview } from '../../components/sponsor/application-detail/PitchHeaderAndOverview';
import { PitchAffiliationsDisplay } from '../../components/sponsor/application-detail/PitchAffiliationsDisplay';
import { PitchOrganizerContactCard } from '../../components/sponsor/application-detail/PitchOrganizerContactCard';
import { PitchPackagesAndActions } from '../../components/sponsor/application-detail/PitchPackagesAndActions';

export const SponsorApplicationDetailPage: React.FC = () => {
  const d = useSponsorApplicationDetail();

  if (d.loading) {
    return (
      <div className="max-w-5xl mx-auto py-20 px-4 text-center space-y-4">
        <div className="animate-spin w-10 h-10 border-3 border-[#63474D] border-t-transparent rounded-full mx-auto" />
        <p className="text-sm font-medium text-gray-600">Loading proposal details...</p>
      </div>
    );
  }

  if (d.errorMsg || !d.application) {
    return (
      <div className="max-w-md mx-auto py-16 px-4 text-center space-y-4 bg-white rounded-3xl border border-[#E8DDD7] shadow-xs my-8">
        <AlertCircle className="w-12 h-12 text-[#AA767C] mx-auto" />
        <h2 className="font-serif text-2xl font-bold text-[#2D1F23]">Application Not Found</h2>
        <p className="text-xs text-[#756366]">{d.errorMsg || 'This proposal does not exist or has been withdrawn.'}</p>
        <Link to="/sponsor" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#63474D] text-white text-xs font-bold shadow-xs hover:bg-[#523a3f]">
          <ArrowLeft className="w-4 h-4" /><span>Back to Explore Pitches</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-20 px-2 sm:px-4">
      <div className="flex items-center justify-between">
        <Link to="/sponsor" className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#63474D] hover:text-[#2D1F23] transition-colors">
          <ArrowLeft className="w-4 h-4" /><span>Back to Explore Pitches</span>
        </Link>
        {d.isAdmin && (
          <button
            type="button"
            onClick={() => d.setShowAdminTakeDownModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-bold transition-colors cursor-pointer"
            title="Admin Moderation: Take down pitch"
          >
            <Trash2 className="w-3.5 h-3.5" /><span>Take Down Pitch</span>
          </button>
        )}
      </div>

      <PitchHeaderAndOverview application={d.application} />
      <PitchAffiliationsDisplay application={d.application} />
      <PitchOrganizerContactCard application={d.application} resolvedSocials={d.resolvedSocials} />
      <PitchPackagesAndActions
        application={d.application}
        selectedPackage={d.selectedPackage}
        activeAction={d.activeAction}
        feedbackMessage={d.feedbackMessage}
        showAdminTakeDownModal={d.showAdminTakeDownModal}
        takingDown={d.takingDown}
        onSelectPackage={(name, amount) => { d.setSelectedPackage(name); d.setPledgedAmount(amount); }}
        onAction={d.handleExpressInterestOrDecline}
        onCloseTakeDownModal={() => d.setShowAdminTakeDownModal(false)}
        onConfirmTakeDown={d.handleAdminTakeDown}
      />
    </div>
  );
};

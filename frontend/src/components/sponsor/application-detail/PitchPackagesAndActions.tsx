import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, AlertTriangle, ArrowRight, CheckCircle2, Trash2, XCircle } from 'lucide-react';
import type { ISponsorshipApplication } from '../../../types/sponsorship';

interface PitchPackagesAndActionsProps {
  application: ISponsorshipApplication;
  selectedPackage: string;
  activeAction: 'INTERESTED' | 'DECLINED' | null;
  feedbackMessage: { type: 'success' | 'error'; text: string } | null;
  showAdminTakeDownModal: boolean;
  takingDown: boolean;
  onSelectPackage: (name: string, amount: number) => void;
  onAction: (status: 'INTERESTED' | 'DECLINED') => void;
  onCloseTakeDownModal: () => void;
  onConfirmTakeDown: () => void;
}

export const PitchPackagesAndActions: React.FC<PitchPackagesAndActionsProps> = ({
  application, selectedPackage, activeAction, feedbackMessage, showAdminTakeDownModal,
  takingDown, onSelectPackage, onAction, onCloseTakeDownModal, onConfirmTakeDown,
}) => (
  <>
    <div className="w-full h-1 bg-gray-300/80 rounded-full my-8" />

    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#2D1F23]">Available Sponsorship Packages</h2>
        <span className="text-xs font-semibold text-gray-500">Select a tier to pledge</span>
      </div>

      {application.packages && application.packages.length > 0 ? (
        <div className="space-y-3">
          {application.packages.map((pkg, idx) => {
            const isSelected = selectedPackage === pkg.name;
            return (
              <div
                key={idx}
                onClick={() => onSelectPackage(pkg.name, pkg.amount)}
                className={`p-4 sm:p-5 rounded-2xl border-2 transition-all cursor-pointer flex items-start justify-between gap-4 ${
                  isSelected ? 'border-[#63474D] bg-[#63474D]/5 ring-1 ring-[#63474D]' : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input type="radio" name="tier-package" checked={isSelected} onChange={() => onSelectPackage(pkg.name, pkg.amount)} className="mt-1 text-[#63474D] focus:ring-[#63474D]" />
                  <div>
                    <span className="font-serif font-bold text-base sm:text-lg text-[#2D1F23]">{pkg.name}</span>
                    <p className="text-xs sm:text-sm text-gray-600 mt-1 leading-relaxed">{pkg.perks}</p>
                  </div>
                </div>
                <span className="font-serif font-bold text-base sm:text-xl text-[#63474D] whitespace-nowrap">
                  {pkg.amount.toLocaleString()} {application.currency}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-gray-500">
          Custom sponsorship package based on total goal: {application.funding_goal.toLocaleString()} {application.currency}
        </p>
      )}
    </div>

    {feedbackMessage && (
      <div className={`p-4 rounded-2xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 max-w-lg mx-auto ${feedbackMessage.type === 'success' ? 'bg-emerald-50 border border-emerald-300 text-emerald-900' : 'bg-red-50 border border-red-300 text-red-900'}`}>
        {feedbackMessage.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" /> : <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />}
        <span>{feedbackMessage.text}</span>
      </div>
    )}

    {application.user_deal_status === 'DECLINED' ? (
      <div className="flex flex-col items-center justify-center p-6 bg-red-50 border border-red-200 rounded-3xl text-center space-y-2 max-w-lg mx-auto shadow-xs pt-6">
        <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center"><XCircle className="w-6 h-6" /></div>
        <p className="font-bold text-red-900 text-base">You have declined this pitch before</p>
        <p className="text-xs text-red-700">This sponsorship pitch has been marked as declined in your records.</p>
      </div>
    ) : application.user_deal_status === 'INTERESTED' || application.user_deal_status === 'PENDING' || application.user_deal_status === 'DEAL_ACCEPTED' ? (
      <div className="flex flex-col items-center justify-center p-6 bg-emerald-50 border border-emerald-200 rounded-3xl text-center space-y-2 max-w-lg mx-auto shadow-xs pt-6">
        <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center"><CheckCircle2 className="w-6 h-6" /></div>
        <p className="font-bold text-emerald-900 text-base">
          {application.user_deal_status === 'DEAL_ACCEPTED' ? 'Deal Accepted' : 'You have marked this pitch as Interested before'}
        </p>
        <p className="text-xs text-emerald-700 max-w-md">
          {application.user_deal_status === 'DEAL_ACCEPTED'
            ? 'The organizer has accepted your sponsorship deal! You can view verified attendee data and deliverables in My Events.'
            : 'You expressed interest in this sponsorship pitch. The organizer will review your profile and reach out directly.'}
        </p>
        <Link to="/sponsor/events" className="inline-flex items-center gap-1.5 px-5 py-2.5 mt-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs">
          <span>View in My Events</span><ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    ) : (
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
        <button
          type="button" disabled={activeAction !== null} onClick={() => onAction('DECLINED')}
          className={`w-full sm:w-56 py-3.5 px-6 rounded-2xl text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 ${
            activeAction === 'DECLINED' ? 'bg-red-700 opacity-90 cursor-wait ring-2 ring-red-400' : activeAction === 'INTERESTED' ? 'bg-red-600 opacity-100 pointer-events-none' : 'bg-red-600 hover:bg-red-700 hover:shadow-lg cursor-pointer'
          }`}
        >
          <XCircle className={`w-5 h-5 ${activeAction === 'DECLINED' ? 'animate-spin' : ''}`} />
          <span>{activeAction === 'DECLINED' ? 'Declining...' : 'Decline'}</span>
        </button>
        <button
          type="button" disabled={activeAction !== null} onClick={() => onAction('INTERESTED')}
          className={`w-full sm:w-56 py-3.5 px-6 rounded-2xl text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 ${
            activeAction === 'INTERESTED' ? 'bg-emerald-700 opacity-90 cursor-wait ring-2 ring-emerald-400' : activeAction === 'DECLINED' ? 'bg-emerald-600 opacity-100 pointer-events-none' : 'bg-emerald-600 hover:bg-emerald-700 hover:shadow-lg cursor-pointer'
          }`}
        >
          <CheckCircle2 className={`w-5 h-5 ${activeAction === 'INTERESTED' ? 'animate-spin' : ''}`} />
          <span>{activeAction === 'INTERESTED' ? 'Submitting...' : 'Mark as Interested'}</span>
        </button>
      </div>
    )}

    {showAdminTakeDownModal && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
        <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-gray-100 space-y-5 animate-scale-in">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center"><AlertTriangle className="w-6 h-6" /></div>
          <div>
            <h3 className="font-serif font-bold text-xl text-gray-900">Take Down Sponsorship Pitch</h3>
            <p className="text-xs text-gray-600 mt-2 leading-relaxed">As an admin, are you sure you want to take down <strong className="text-gray-900">"{application.event_title}"</strong>?</p>
            <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] leading-relaxed">
              This pitch will be immediately closed and removed from the marketplace for all users.
            </div>
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" disabled={takingDown} onClick={onCloseTakeDownModal} className="px-4 py-2.5 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer">Cancel</button>
            <button type="button" disabled={takingDown} onClick={onConfirmTakeDown} className="px-5 py-2.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50">
              {takingDown ? <><div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /><span>Taking down...</span></> : <><Trash2 className="w-3.5 h-3.5" /><span>Take Down Pitch</span></>}
            </button>
          </div>
        </div>
      </div>
    )}
  </>
);

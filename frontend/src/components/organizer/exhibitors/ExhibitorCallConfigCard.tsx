import React from 'react';
import { Edit2, Info, Store } from 'lucide-react';
import type { ExhibitorPricingMode, IExhibitorPaymentConfig } from '../../../types/exhibitor';
import type { RegistrationQuestion } from '../../../types/event';
import { Button } from '../../ui/Button';
import { ExhibitorCallConfigForm } from './ExhibitorCallConfigForm';

export interface ExhibitorCallConfigProps {
  isEnabled: boolean;
  isPaid: boolean;
  setIsPaid: (v: boolean) => void;
  callStatus: 'draft' | 'open' | 'closed';
  setCallStatus: (v: 'draft' | 'open' | 'closed') => void;
  pricingMode: ExhibitorPricingMode;
  setPricingMode: (v: ExhibitorPricingMode) => void;
  totalSpaceSqm: number;
  setTotalSpaceSqm: (v: number) => void;
  pricePerSqm: number;
  setPricePerSqm: (v: number) => void;
  fixedFee: number;
  setFixedFee: (v: number) => void;
  sheebaCutPercent: number;
  maxExhibitors: number;
  setMaxExhibitors: (v: number) => void;
  description: string;
  setDescription: (v: string) => void;
  specifications: string;
  setSpecifications: (v: string) => void;
  applicationDeadline: string;
  setApplicationDeadline: (v: string) => void;
  hasBoothNumbers: boolean;
  setHasBoothNumbers: (v: boolean) => void;
  hasVendorCheckin: boolean;
  setHasVendorCheckin: (v: boolean) => void;
  customQuestions: RegistrationQuestion[];
  paymentConfig: IExhibitorPaymentConfig;
  setPaymentConfig: React.Dispatch<React.SetStateAction<IExhibitorPaymentConfig>>;
  isSavingCall: boolean;
  isTogglingEnable: boolean;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (v: boolean) => void;
  onToggleEnable: (enable: boolean) => void;
  onSaveCall: (e: React.FormEvent) => void;
  onOpenQuestionsModal: () => void;
}

export const ExhibitorCallConfigCard: React.FC<ExhibitorCallConfigProps> = (props) => {
  const {
    isEnabled, isPaid, callStatus, pricingMode, pricePerSqm, fixedFee, applicationDeadline,
    customQuestions, isTogglingEnable, isSettingsOpen, setIsSettingsOpen, onToggleEnable, onSaveCall, onOpenQuestionsModal,
  } = props;

  return (
    <div className="bg-white border border-[#E8DDD7] rounded-3xl p-5 sm:p-6 shadow-2xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <h4 className="font-serif font-bold text-base text-[#2D1F23]">Exhibitor Call Configuration</h4>
          {isEnabled && (
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              callStatus === 'open' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
              : callStatus === 'closed' ? 'bg-red-100 text-red-800 border border-red-200'
              : 'bg-amber-100 text-amber-800 border border-amber-200'
            }`}>
              Call {callStatus.toUpperCase()}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 self-end sm:self-center">
          {isEnabled && (
            <Button variant="outline" size="sm" onClick={() => setIsSettingsOpen(!isSettingsOpen)} icon={<Edit2 className="w-3.5 h-3.5" />}>
              {isSettingsOpen ? 'Hide Form' : 'Edit Specifications'}
            </Button>
          )}
          <div className={`flex items-center gap-2.5 ${isEnabled ? 'pl-3 border-l border-gray-200' : ''}`}>
            <span className="text-xs font-semibold text-[#2D1F23]">{isEnabled ? 'Exhibitors Enabled' : 'Exhibitors Disabled'}</span>
            <button
              type="button"
              disabled={isTogglingEnable}
              onClick={() => onToggleEnable(!isEnabled)}
              className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${isTogglingEnable ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'} ${isEnabled ? 'bg-emerald-600' : 'bg-gray-200'}`}
            >
              <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ${isEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>
      </div>

      {!isEnabled ? (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-gray-500 bg-[#FAF7F5] p-4 rounded-2xl">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-[#63474D] shrink-0" />
            <span>Exhibitors are currently turned off. Turn on the toggle above to configure booth space, pricing, and open the exhibitor call.</span>
          </div>
          <Button variant="primary" size="sm" disabled={isTogglingEnable} isLoading={isTogglingEnable} onClick={() => onToggleEnable(true)} icon={<Store className="w-3.5 h-3.5" />} className="shrink-0">
            Turn On Exhibitors
          </Button>
        </div>
      ) : !isSettingsOpen ? (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-3.5 bg-[#FAF7F5] rounded-2xl space-y-1">
            <span className="text-[10px] uppercase font-bold text-gray-400">Call Status</span>
            <p className="font-bold text-[#2D1F23] capitalize flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${callStatus === 'open' ? 'bg-emerald-500' : callStatus === 'closed' ? 'bg-red-500' : 'bg-amber-500'}`} />
              {callStatus} ({callStatus === 'open' ? 'Visible to exhibitors' : 'Hidden from explore marketplace'})
            </p>
          </div>
          <div className="p-3.5 bg-[#FAF7F5] rounded-2xl space-y-1">
            <span className="text-[10px] uppercase font-bold text-gray-400">Pricing Model</span>
            <p className="font-bold text-[#2D1F23]">
              {!isPaid ? 'Free / Unpaid (No Fee Charged)' : pricingMode === 'fixed' ? `Fixed Fee: ${fixedFee.toLocaleString()} ETB` : `Per m²: ${pricePerSqm.toLocaleString()} ETB/m²`}
            </p>
          </div>
          <div className="p-3.5 bg-[#FAF7F5] rounded-2xl space-y-1">
            <span className="text-[10px] uppercase font-bold text-gray-400">Application Deadline</span>
            <p className="font-bold text-[#2D1F23]">{applicationDeadline ? new Date(applicationDeadline).toLocaleDateString() : 'No deadline set'}</p>
          </div>
          <div className="p-3.5 bg-[#FAF7F5] rounded-2xl space-y-1">
            <span className="text-[10px] uppercase font-bold text-gray-400">Questions Configured</span>
            <p className="font-bold text-[#2D1F23] flex items-center justify-between">
              <span>{customQuestions.length} Questions</span>
              <button type="button" onClick={onOpenQuestionsModal} className="text-[11px] text-[#63474D] underline font-semibold hover:text-[#2D1F23] cursor-pointer">View</button>
            </p>
          </div>
        </div>
      ) : (
        <ExhibitorCallConfigForm {...props} onCancel={() => setIsSettingsOpen(false)} onSubmit={onSaveCall} />
      )}
    </div>
  );
};

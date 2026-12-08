import React from 'react';
import { Check, Copy } from 'lucide-react';
import type { IExhibitorBooth } from '../../../types/exhibitor';

const PROVIDER_NAMES: Record<string, string> = {
  cbe: 'Commercial Bank of Ethiopia (CBE)',
  telebirr: 'Telebirr (Ethio Telecom)',
  awash: 'Awash Bank',
  boa: 'Bank of Abyssinia',
  dashen: 'Dashen Bank',
  zemen: 'Zemen Bank',
  other: 'Bank / Mobile Money',
};

interface BoothPaymentDestinationsProps {
  booth: IExhibitorBooth;
  selectedDestinationIndex: number;
  copiedIndex: number | null;
  onSelectDestination: (idx: number) => void;
  onCopyAccount: (accountNum: string, idx: number) => void;
}

export const BoothPaymentDestinations: React.FC<BoothPaymentDestinationsProps> = ({
  booth,
  selectedDestinationIndex,
  copiedIndex,
  onSelectDestination,
  onCopyAccount,
}) => (
  <div className="space-y-2.5 pt-1">
    <div className="flex items-center justify-between">
      <label className="block text-xs font-bold uppercase tracking-wider text-[#2D1F23]">
        Step 1: Transfer fee to Organizer Account
      </label>
      <span className="text-[11px] text-gray-500">Tap account to select destination</span>
    </div>

    {booth.paymentConfig?.instructions && (
      <div className="p-3 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs space-y-1">
        <span className="text-[10px] uppercase font-bold text-gray-500 block">Organizer Payment Instructions</span>
        <p className="text-gray-700 whitespace-pre-wrap text-[11px] leading-relaxed">{booth.paymentConfig.instructions}</p>
      </div>
    )}

    {booth.paymentConfig?.destinations && booth.paymentConfig.destinations.length > 0 ? (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {booth.paymentConfig.destinations.map((pm, idx) => {
          const isSelected = selectedDestinationIndex === idx;
          return (
            <div
              key={pm.id || idx}
              onClick={() => onSelectDestination(idx)}
              className={`p-3 rounded-2xl border transition-all cursor-pointer relative ${
                isSelected ? 'bg-white border-[#63474D] shadow-sm ring-2 ring-[#63474D]/25' : 'bg-white/70 border-gray-200 hover:bg-white hover:border-gray-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block px-2 py-0.5 bg-[#63474D]/10 text-[#63474D] text-[10px] font-bold rounded-md uppercase tracking-wider mb-1">
                    {pm.provider.toUpperCase()}
                  </span>
                  <p className="text-xs font-bold text-[#2D1F23]">
                    {pm.label || PROVIDER_NAMES[pm.provider.toLowerCase()] || pm.provider}
                  </p>
                  {pm.accountHolder && <p className="text-[11px] text-gray-500 mt-0.5">Holder: {pm.accountHolder}</p>}
                </div>
                {isSelected && (
                  <span className="w-5 h-5 rounded-full bg-[#63474D] text-white flex items-center justify-center shrink-0"><Check className="w-3 h-3" /></span>
                )}
              </div>

              <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#2D1F23] tracking-wide">{pm.accountNumber}</span>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onCopyAccount(pm.accountNumber, idx); }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 hover:bg-gray-200 rounded-lg text-[11px] font-semibold text-gray-700 transition cursor-pointer"
                  title="Copy account number"
                >
                  {copiedIndex === idx ? (
                    <><Check className="w-3 h-3 text-emerald-600" /><span className="text-emerald-700 font-bold">Copied</span></>
                  ) : (
                    <><Copy className="w-3 h-3 text-gray-500" /><span>Copy</span></>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    ) : (
      <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl text-xs space-y-1 text-amber-900">
        <span className="font-bold block">No Direct Accounts Listed</span>
        <p className="text-[11px] text-amber-800">
          The organizer has not added specific receiving bank accounts yet. Please contact the event organizer for account details.
        </p>
      </div>
    )}
  </div>
);

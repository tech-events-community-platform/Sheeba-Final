import React from 'react';
import { Check, Copy } from 'lucide-react';
import type { PaymentDestination } from '../../types/event';
import {
  CHECKOUT_PROVIDER_NAMES,
  DEFAULT_CHECKOUT_PAYMENT_METHODS,
} from './checkoutHelpers';

interface CheckoutPaymentDestinationsProps {
  paymentMethods?: PaymentDestination[];
  selectedDestinationIndex: number;
  setSelectedDestinationIndex: (idx: number) => void;
  copiedIndex: number | null;
  onCopyAccount: (accountNum: string, index: number) => void;
}

export const CheckoutPaymentDestinations: React.FC<CheckoutPaymentDestinationsProps> = ({
  paymentMethods,
  selectedDestinationIndex,
  setSelectedDestinationIndex,
  copiedIndex,
  onCopyAccount,
}) => {
  const list =
    paymentMethods && paymentMethods.length > 0
      ? paymentMethods
      : DEFAULT_CHECKOUT_PAYMENT_METHODS;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold uppercase tracking-wider text-black">
          Step 1: Transfer fee to Organizer Account
        </label>
        <span className="text-[11px] text-gray-500">Tap to select destination</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {list.map((pm, idx) => {
          const isSelected = selectedDestinationIndex === idx;
          return (
            <div
              key={pm.id || idx}
              onClick={() => setSelectedDestinationIndex(idx)}
              className={`p-3.5 rounded-2xl border transition-all cursor-pointer relative ${
                isSelected
                  ? 'bg-white border-[#63474D] shadow-sm ring-2 ring-[#63474D]/25'
                  : 'bg-white/50 border-gray-200 hover:bg-white hover:border-gray-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block px-2 py-0.5 bg-[#63474D]/10 text-[#63474D] text-[10px] font-bold rounded-md uppercase tracking-wider mb-1">
                    {pm.provider.toUpperCase()}
                  </span>
                  <p className="text-xs font-bold text-black">
                    {pm.label || CHECKOUT_PROVIDER_NAMES[pm.provider] || pm.provider}
                  </p>
                  {pm.accountHolder && (
                    <p className="text-[11px] text-gray-500 mt-0.5">Holder: {pm.accountHolder}</p>
                  )}
                </div>

                {isSelected && (
                  <span className="w-5 h-5 rounded-full bg-[#63474D] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </div>

              <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-black tracking-wide">
                  {pm.accountNumber}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCopyAccount(pm.accountNumber, idx);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 hover:bg-gray-200 rounded-lg text-[11px] font-semibold text-gray-700 transition cursor-pointer"
                  title="Copy account number"
                >
                  {copiedIndex === idx ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span className="text-emerald-700 font-bold">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 text-gray-500" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

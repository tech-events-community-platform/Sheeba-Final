import React from 'react';
import { Plus, Trash2, Wallet } from 'lucide-react';
import type { IExhibitorPaymentConfig } from '../../../types/exhibitor';
import type { PaymentDestination } from '../../../types/event';

interface ExhibitorPaymentConfigSectionProps {
  paymentConfig: IExhibitorPaymentConfig;
  setPaymentConfig: React.Dispatch<React.SetStateAction<IExhibitorPaymentConfig>>;
}

export const ExhibitorPaymentConfigSection: React.FC<ExhibitorPaymentConfigSectionProps> = ({
  paymentConfig,
  setPaymentConfig,
}) => {
  const handleAddDestination = () => {
    const newDest: PaymentDestination = {
      provider: 'telebirr',
      accountNumber: '',
      accountHolder: '',
      label: 'Main Receiving Account',
    };
    setPaymentConfig((prev) => ({ ...prev, destinations: [...(prev.destinations || []), newDest] }));
  };

  const handleRemoveDestination = (idx: number) => {
    setPaymentConfig((prev) => ({
      ...prev,
      destinations: (prev.destinations || []).filter((_, i) => i !== idx),
    }));
  };

  const handleUpdateDestination = (idx: number, field: keyof PaymentDestination, val: string) => {
    setPaymentConfig((prev) => {
      const list = [...(prev.destinations || [])];
      list[idx] = { ...list[idx], [field]: val };
      return { ...prev, destinations: list };
    });
  };

  return (
    <div className="p-4 bg-white border border-[#E8DDD7] rounded-2xl space-y-4">
      <div className="flex items-center gap-2 text-xs font-bold text-[#2D1F23]">
        <Wallet className="w-4 h-4 text-[#63474D]" />
        <span>Exhibitor Payment Methods &amp; Bank Settlement Accounts</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="flex items-center gap-2 text-xs font-semibold text-[#2D1F23] cursor-pointer">
          <input
            type="checkbox"
            checked={paymentConfig.allowChapa ?? true}
            onChange={(e) => setPaymentConfig((prev) => ({ ...prev, allowChapa: e.target.checked }))}
            className="w-4 h-4 rounded text-[#63474D] focus:ring-[#63474D]"
          />
          <span>Enable Chapa Online Checkout</span>
        </label>

        <label className="flex items-center gap-2 text-xs font-semibold text-[#2D1F23] cursor-pointer">
          <input
            type="checkbox"
            checked={paymentConfig.allowManual ?? false}
            onChange={(e) => setPaymentConfig((prev) => ({ ...prev, allowManual: e.target.checked }))}
            className="w-4 h-4 rounded text-[#63474D] focus:ring-[#63474D]"
          />
          <span>Allow Offline / Manual Payment (Direct Bank Transfer)</span>
        </label>
      </div>

      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1">
          Payment Instructions for Exhibitors (Optional)
        </label>
        <textarea
          rows={2}
          placeholder="e.g. Please transfer the total amount within 3 business days of application approval and send reference slip."
          value={paymentConfig.instructions || ''}
          onChange={(e) => setPaymentConfig((prev) => ({ ...prev, instructions: e.target.value }))}
          className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] resize-none"
        />
      </div>

      <div className="space-y-2 pt-2 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold text-[#2D1F23]">Receiving Bank &amp; Mobile Money Accounts</label>
          <button
            type="button"
            onClick={handleAddDestination}
            className="text-xs text-[#63474D] font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Account</span>
          </button>
        </div>

        {(paymentConfig.destinations || []).length === 0 ? (
          <p className="text-[11px] text-gray-400">No direct receiving bank accounts added.</p>
        ) : (
          <div className="space-y-2">
            {(paymentConfig.destinations || []).map((dest, dIdx) => (
              <div key={dIdx} className="p-3 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl grid grid-cols-1 sm:grid-cols-4 gap-2 items-center text-xs">
                <input
                  type="text"
                  placeholder="Provider (e.g. telebirr, CBE)"
                  value={dest.provider}
                  onChange={(e) => handleUpdateDestination(dIdx, 'provider', e.target.value)}
                  className="px-2.5 py-1.5 bg-white border border-[#E8DDD7] rounded-lg text-xs"
                />
                <input
                  type="text"
                  placeholder="Account / Phone Number"
                  value={dest.accountNumber}
                  onChange={(e) => handleUpdateDestination(dIdx, 'accountNumber', e.target.value)}
                  className="px-2.5 py-1.5 bg-white border border-[#E8DDD7] rounded-lg text-xs"
                />
                <input
                  type="text"
                  placeholder="Account Holder Name"
                  value={dest.accountHolder || ''}
                  onChange={(e) => handleUpdateDestination(dIdx, 'accountHolder', e.target.value)}
                  className="px-2.5 py-1.5 bg-white border border-[#E8DDD7] rounded-lg text-xs"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Label (e.g. Primary)"
                    value={dest.label || ''}
                    onChange={(e) => handleUpdateDestination(dIdx, 'label', e.target.value)}
                    className="flex-1 px-2.5 py-1.5 bg-white border border-[#E8DDD7] rounded-lg text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveDestination(dIdx)}
                    className="p-1 text-red-500 hover:text-red-700 cursor-pointer shrink-0"
                    title="Remove Destination"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

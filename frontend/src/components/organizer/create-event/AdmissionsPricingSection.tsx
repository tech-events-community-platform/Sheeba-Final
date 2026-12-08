import React from 'react';
import { CreditCard, Plus, Trash2 } from 'lucide-react';
import type { PaymentDestination } from '../../../types/event';

interface AdmissionsPricingSectionProps {
  isPaid: boolean;
  setIsPaid: (v: boolean) => void;
  ticketPrice: number;
  setTicketPrice: (v: number) => void;
  paymentMethods: PaymentDestination[];
  onAddPaymentMethod: () => void;
  onUpdatePaymentMethod: (idx: number, field: keyof PaymentDestination, val: string) => void;
  onRemovePaymentMethod: (idx: number) => void;
  errors: Record<string, string>;
  children?: React.ReactNode;
}

export const AdmissionsPricingSection: React.FC<AdmissionsPricingSectionProps> = ({
  isPaid, setIsPaid, ticketPrice, setTicketPrice, paymentMethods,
  onAddPaymentMethod, onUpdatePaymentMethod, onRemovePaymentMethod, errors, children,
}) => (
  <div className="bg-white p-6 sm:p-7 rounded-3xl border border-[#E8DDD7] shadow-2xs space-y-4">
    <div className="flex items-center justify-between">
      <h2 className="font-serif font-bold text-base text-[#2D1F23] flex items-center gap-2">
        <CreditCard className="w-4 h-4 text-[#63474D]" />
        2. Admissions & Pricing
      </h2>
      <label className="flex items-center gap-2 cursor-pointer select-none">
        <input type="checkbox" checked={isPaid} onChange={(e) => setIsPaid(e.target.checked)} className="w-4 h-4 text-[#63474D] rounded cursor-pointer" />
        <span className="text-xs font-bold text-[#2D1F23]">Paid Event</span>
      </label>
    </div>

    {isPaid && (
      <div className="p-4 sm:p-5 bg-[#FAF7F5] rounded-2xl border border-[#E8DDD7] space-y-4 animate-fade-in">
        <div>
          <label className="block text-xs font-bold text-[#2D1F23] mb-1">Single Ticket Price (in ETB) *</label>
          <p className="text-[11px] text-[#756366] mb-2">Set admission price in Ethiopian Birr. The backend verifies all transactions against this authoritative price.</p>
          <div className="relative max-w-xs">
            <input type="number" min="1" max="1000000" step="any" placeholder="250" value={ticketPrice || ''} onChange={(e) => setTicketPrice(Number(e.target.value))} className="w-full pl-3.5 pr-14 py-2.5 bg-white border border-[#E8DDD7] rounded-xl text-xs font-bold text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#756366]">ETB</span>
          </div>
          {errors.ticketPrice && <p className="text-[11px] text-red-600 mt-1">{errors.ticketPrice}</p>}
        </div>

        <div className="pt-3 border-t border-[#E8DDD7] space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <label className="block text-xs font-bold text-[#2D1F23]">Receiving Payment Destinations *</label>
              <p className="text-[11px] text-[#756366] mt-0.5">Configure receiving accounts (e.g. CBE, Telebirr) where attendees send payment.</p>
            </div>
            <button type="button" onClick={onAddPaymentMethod} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#63474D] text-white hover:bg-[#4E373C] text-xs font-semibold rounded-xl transition cursor-pointer shadow-2xs">
              <Plus className="w-3.5 h-3.5" /><span>Add Payment Method</span>
            </button>
          </div>
          {errors.paymentMethods && <p className="text-[11px] text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200">{errors.paymentMethods}</p>}

          <div className="space-y-3 pt-1">
            {paymentMethods.map((pm, idx) => (
              <div key={pm.id || idx} className="p-3.5 bg-white rounded-2xl border border-[#E8DDD7] shadow-2xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#63474D] uppercase tracking-wider">Method #{idx + 1}</span>
                  {paymentMethods.length > 1 && (
                    <button type="button" onClick={() => onRemovePaymentMethod(idx)} className="text-red-400 hover:text-red-600 p-1 rounded-lg hover:bg-red-50 transition cursor-pointer" title="Remove method">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#2D1F23] mb-1">Payment Provider *</label>
                    <select value={pm.provider} onChange={(e) => onUpdatePaymentMethod(idx, 'provider', e.target.value)} className="w-full px-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] font-medium focus:outline-none focus:ring-2 focus:ring-[#63474D]">
                      <option value="cbe">Commercial Bank of Ethiopia (CBE)</option>
                      <option value="telebirr">Telebirr (Ethio Telecom)</option>
                      <option value="awash">Awash Bank</option>
                      <option value="boa">Bank of Abyssinia (BOA)</option>
                      <option value="dashen">Dashen Bank</option>
                      <option value="zemen">Zemen Bank</option>
                      <option value="other">Other Bank / Wallet</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#2D1F23] mb-1">Account Number or Phone *</label>
                    <input type="text" required placeholder={pm.provider === 'telebirr' ? 'e.g. 09876543221' : 'e.g. 100098765432'} value={pm.accountNumber} onChange={(e) => onUpdatePaymentMethod(idx, 'accountNumber', e.target.value)} className="w-full px-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs font-mono text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#2D1F23] mb-1">Account Holder Name</label>
                    <input type="text" placeholder="e.g. GDG Addis / Event Team" value={pm.accountHolder || ''} onChange={(e) => onUpdatePaymentMethod(idx, 'accountHolder', e.target.value)} className="w-full px-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#2D1F23] mb-1">Display Label (Optional)</label>
                    <input type="text" placeholder="e.g. CBE Main Account" value={pm.label || ''} onChange={(e) => onUpdatePaymentMethod(idx, 'label', e.target.value)} className="w-full px-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )}

    {children}
  </div>
);

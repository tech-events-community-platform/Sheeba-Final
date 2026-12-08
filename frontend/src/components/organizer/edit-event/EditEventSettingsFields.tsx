import React from 'react';
import { DollarSign, Globe, Plus, Sparkles, Trash2, Users } from 'lucide-react';
import type { PaymentDestination } from '../../../types/event';
import type { EditEventFormState } from './useEditEventForm';

interface EditEventSettingsFieldsProps {
  formData: EditEventFormState;
  setFormData: React.Dispatch<React.SetStateAction<EditEventFormState>>;
  paymentMethods: PaymentDestination[];
  onAddPaymentMethod: () => void;
  onRemovePaymentMethod: (i: number) => void;
  onUpdatePaymentMethod: (i: number, f: keyof PaymentDestination, val: string) => void;
}

const SwitchPill: React.FC<{ checked: boolean; onChange: (v: boolean) => void; color?: string }> = ({
  checked, onChange, color = 'peer-checked:bg-[#63474D]',
}) => (
  <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-0.5 select-none">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="sr-only peer" />
    <div className={`w-10 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${color}`} />
  </label>
);

export const EditEventSettingsFields: React.FC<EditEventSettingsFieldsProps> = ({
  formData, setFormData, paymentMethods, onAddPaymentMethod, onRemovePaymentMethod, onUpdatePaymentMethod,
}) => (
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end p-4 bg-gray-50/80 rounded-2xl border border-gray-200/70">
    <div className="space-y-1.5">
      <label className="block text-xs font-bold text-[#2D1F23] flex items-center gap-1"><Users className="w-3.5 h-3.5 text-[#63474D]" /> Attendee Capacity</label>
      <input type="number" min="1" required value={formData.capacity} onChange={(e) => setFormData({ ...formData, capacity: Number(e.target.value) })} className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-medium text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
    </div>
    <div className="space-y-1.5">
      <label className="block text-xs font-bold text-[#2D1F23] flex items-center gap-1"><DollarSign className="w-3.5 h-3.5 text-[#63474D]" /> Admission Type</label>
      <div className="flex items-center gap-4 h-10 px-3 bg-white border border-gray-200 rounded-xl">
        <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#2D1F23]">
          <input type="radio" name="isPaid" checked={!formData.isPaid} onChange={() => setFormData({ ...formData, isPaid: false, ticketPrice: 0 })} className="text-[#63474D] focus:ring-[#63474D]" /><span>Free</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#2D1F23]">
          <input type="radio" name="isPaid" checked={formData.isPaid} onChange={() => setFormData({ ...formData, isPaid: true })} className="text-[#63474D] focus:ring-[#63474D]" /><span>Paid</span>
        </label>
      </div>
    </div>

    {formData.isPaid && (
      <>
        <div className="space-y-1.5 animate-fade-in">
          <label className="block text-xs font-bold text-[#2D1F23]">Ticket Price (ETB) <span className="text-red-600">*</span></label>
          <div className="relative">
            <input type="number" min="1" max="1000000" step="any" required value={formData.ticketPrice || ''} onChange={(e) => setFormData({ ...formData, ticketPrice: Number(e.target.value) })} placeholder="250" className="w-full px-3.5 py-2.5 pr-12 bg-white border border-gray-200 rounded-xl text-xs font-medium text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
            <span className="absolute right-3 top-2.5 text-xs font-bold text-gray-500">ETB</span>
          </div>
        </div>

        <div className="sm:col-span-3 space-y-3 pt-3 border-t border-gray-200/80 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <label className="block text-xs font-bold text-[#2D1F23]">Receiving Payment Destinations *</label>
              <p className="text-[11px] text-gray-500">Configure bank/wallet accounts where attendees send admission fees.</p>
            </div>
            <button type="button" onClick={onAddPaymentMethod} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#63474D] text-white hover:bg-[#4E373C] text-xs font-semibold rounded-xl transition cursor-pointer"><Plus className="w-3.5 h-3.5" /><span>Add Destination</span></button>
          </div>
          <div className="space-y-3 pt-1">
            {paymentMethods.map((pm, idx) => (
              <div key={pm.id || idx} className="p-3 bg-white rounded-xl border border-gray-200 shadow-2xs space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-[#63474D] uppercase tracking-wider">Method #{idx + 1}</span>
                  {paymentMethods.length > 1 && <button type="button" onClick={() => onRemovePaymentMethod(idx)} className="text-red-400 hover:text-red-600 p-1 rounded hover:bg-red-50 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-[#2D1F23] mb-0.5">Provider</label>
                    <select value={pm.provider} onChange={(e) => onUpdatePaymentMethod(idx, 'provider', e.target.value)} className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-[#2D1F23] focus:outline-none focus:ring-1 focus:ring-[#63474D]">
                      <option value="cbe">Commercial Bank of Ethiopia (CBE)</option><option value="telebirr">Telebirr (Ethio Telecom)</option><option value="awash">Awash Bank</option><option value="boa">Bank of Abyssinia (BOA)</option><option value="dashen">Dashen Bank</option><option value="zemen">Zemen Bank</option><option value="other">Other Bank / Wallet</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#2D1F23] mb-0.5">Account / Phone *</label>
                    <input type="text" required placeholder={pm.provider === 'telebirr' ? 'e.g. 09876543221' : 'e.g. 100098765432'} value={pm.accountNumber} onChange={(e) => onUpdatePaymentMethod(idx, 'accountNumber', e.target.value)} className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-mono text-[#2D1F23] focus:outline-none focus:ring-1 focus:ring-[#63474D]" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#2D1F23] mb-0.5">Account Holder Name</label>
                    <input type="text" placeholder="e.g. Event Organizer Team" value={pm.accountHolder || ''} onChange={(e) => onUpdatePaymentMethod(idx, 'accountHolder', e.target.value)} className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs text-[#2D1F23] focus:outline-none focus:ring-1 focus:ring-[#63474D]" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#2D1F23] mb-0.5">Label (Optional)</label>
                    <input type="text" placeholder="e.g. CBE Primary" value={pm.label || ''} onChange={(e) => onUpdatePaymentMethod(idx, 'label', e.target.value)} className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs text-[#2D1F23] focus:outline-none focus:ring-1 focus:ring-[#63474D]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </>
    )}

    <div className="pt-3 border-t border-gray-200/80 flex items-center justify-between sm:col-span-3">
      <div><span className="text-xs font-bold text-[#2D1F23] block">Require Organizer Approval</span><span className="text-[11px] text-gray-500 block mt-0.5">Hold registrations in pending review until you approve them and issue ticket passes.</span></div>
      <SwitchPill checked={formData.requiresApproval} onChange={(v) => setFormData({ ...formData, requiresApproval: v })} />
    </div>

    <div className="pt-3 border-t border-gray-200/80 flex items-center justify-between sm:col-span-3">
      <div><span className="text-xs font-bold text-[#2D1F23] block">Do you need event scanners?</span><span className="text-[11px] text-[#756366] block mt-0.5">Enable this option if you want to assign people to manage QR code scanning and attendee check-in at your event.</span></div>
      <SwitchPill checked={formData.requiresScanners} onChange={(v) => setFormData({ ...formData, requiresScanners: v })} />
    </div>

    <div className="pt-3 border-t border-gray-200/80 space-y-2 sm:col-span-3">
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-[#2D1F23] flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-[#2A7B5F]" />Publicize in Sheeba (Landing Page)</span>
          <span className="text-[11px] text-[#756366] block mt-0.5 leading-relaxed">Feature this event under the Landing Page's <strong>Upcoming Events</strong> section. When turned off, the event is private and accessible only via direct share link.</span>
        </div>
        <SwitchPill checked={formData.isPublicized} onChange={(v) => setFormData({ ...formData, isPublicized: v })} color="peer-checked:bg-[#2A7B5F]" />
      </div>
      {formData.isPublicized && (
        <div className="p-2.5 bg-[#EAF4EF] border border-[#2A7B5F]/20 rounded-xl flex items-center gap-2 text-[11px] text-[#2A7B5F] font-medium animate-fade-in">
          <Sparkles className="w-3.5 h-3.5 shrink-0" /><span>Active: Event is published and discoverable on Sheeba Landing Page Upcoming Events.</span>
        </div>
      )}
    </div>
  </div>
);

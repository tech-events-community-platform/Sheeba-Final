import React from 'react';
import { CreditCard, Upload } from 'lucide-react';

interface ManualPaymentSectionProps {
  ticketPrice: number;
  paymentOption: 'verified' | 'pending';
  setPaymentOption: (v: 'verified' | 'pending') => void;
  paymentReference: string;
  setPaymentReference: (v: string) => void;
  paymentMethod: string;
  setPaymentMethod: (v: string) => void;
  screenshotUrl: string;
  isUploadingScreenshot: boolean;
  onUploadScreenshot: (file: File) => void;
}

export const ManualPaymentSection: React.FC<ManualPaymentSectionProps> = ({
  ticketPrice, paymentOption, setPaymentOption, paymentReference, setPaymentReference,
  paymentMethod, setPaymentMethod, screenshotUrl, isUploadingScreenshot, onUploadScreenshot,
}) => (
  <div className="space-y-4 pt-3 border-t border-gray-100">
    <h4 className="text-xs font-bold text-[#63474D] uppercase tracking-wider flex items-center gap-1.5">
      <CreditCard className="w-3.5 h-3.5" />
      3. Payment Details ({ticketPrice} ETB)
    </h4>

    <div className="grid grid-cols-2 gap-2">
      <button type="button" onClick={() => setPaymentOption('verified')} className={`p-3 rounded-2xl border text-left cursor-pointer transition-all ${paymentOption === 'verified' ? 'border-[#63474D] bg-[#63474D]/10 font-bold text-[#2D1F23]' : 'border-gray-200 bg-white hover:border-gray-300 text-gray-700'}`}>
        <p className="text-xs">Bank / Wallet Paid</p>
        <p className="text-[10px] text-gray-500 font-normal mt-0.5">Verify reference & issue instant QR ticket</p>
      </button>
      <button type="button" onClick={() => setPaymentOption('pending')} className={`p-3 rounded-2xl border text-left cursor-pointer transition-all ${paymentOption === 'pending' ? 'border-[#63474D] bg-[#63474D]/10 font-bold text-[#2D1F23]' : 'border-gray-200 bg-white hover:border-gray-300 text-gray-700'}`}>
        <p className="text-xs">Payment Pending</p>
        <p className="text-[10px] text-gray-500 font-normal mt-0.5">Record registration; ticket holds until paid</p>
      </button>
    </div>

    {paymentOption === 'verified' && (
      <div className="space-y-3 p-3.5 rounded-2xl bg-[#FAF7F5]/80 border border-[#E8DDD7]">
        <div>
          <label className="block text-xs font-semibold text-[#2D1F23] mb-1">Transaction Reference / ID <span className="text-red-500">*</span></label>
          <input type="text" placeholder="e.g. CBE or Telebirr reference code" value={paymentReference} onChange={(e) => setPaymentReference(e.target.value)} className="w-full px-3.5 py-2 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#2D1F23] mb-1">Payment Provider</label>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full px-3 py-2 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]">
              <option value="">Select provider...</option>
              <option value="cbe">Commercial Bank of Ethiopia (CBE)</option>
              <option value="telebirr">Telebirr</option>
              <option value="awash">Awash Bank</option>
              <option value="boa">Bank of Abyssinia</option>
              <option value="manual">Cash / Direct Organizer Verification</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2D1F23] mb-1">Receipt Screenshot (Optional)</label>
            <label className="flex items-center justify-center gap-1.5 px-3 py-2 border border-dashed border-[#63474D]/40 bg-white rounded-xl cursor-pointer hover:bg-gray-50 text-xs text-[#63474D] font-medium">
              <Upload className="w-3.5 h-3.5" />
              <span>{isUploadingScreenshot ? 'Uploading...' : screenshotUrl ? 'Change image' : 'Upload receipt'}</span>
              <input type="file" accept="image/*" disabled={isUploadingScreenshot} onChange={(e) => { const f = e.target.files?.[0]; if (f) onUploadScreenshot(f); }} className="hidden" />
            </label>
          </div>
        </div>
      </div>
    )}
  </div>
);

import React from 'react';
import { Clock, CreditCard, FileText, UploadCloud } from 'lucide-react';
import type { Event } from '../../types/event';
import { CheckoutPaymentDestinations } from './CheckoutPaymentDestinations';

interface CheckoutPaymentSectionProps {
  event: Event;
  selectedDestinationIndex: number;
  setSelectedDestinationIndex: (idx: number) => void;
  copiedIndex: number | null;
  onCopyAccount: (accountNum: string, index: number) => void;
  paymentOption: 'reference' | 'screenshot';
  setPaymentOption: (opt: 'reference' | 'screenshot') => void;
  paymentReference: string;
  setPaymentReference: (val: string) => void;
  screenshotFile: File | null;
  screenshotPreview: string | null;
  isUploadingScreenshot: boolean;
  onScreenshotSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClearScreenshot: () => void;
}

export const CheckoutPaymentSection: React.FC<CheckoutPaymentSectionProps> = ({
  event,
  selectedDestinationIndex,
  setSelectedDestinationIndex,
  copiedIndex,
  onCopyAccount,
  paymentOption,
  setPaymentOption,
  paymentReference,
  setPaymentReference,
  screenshotFile,
  screenshotPreview,
  isUploadingScreenshot,
  onScreenshotSelect,
  onClearScreenshot,
}) => {
  if (!event.isPaid || (event.ticketPrice || 0) <= 0) return null;

  return (
    <div className="space-y-6 pt-4 border-t border-gray-300">
      {event.requiresApproval ? (
        <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-2xl space-y-1.5">
          <div className="flex items-center gap-2 text-amber-900 font-bold text-xs">
            <Clock className="w-4 h-4 text-amber-700" />
            <span>Ticket Price: {event.ticketPrice} ETB (Payable upon approval)</span>
          </div>
          <p className="text-[11px] text-amber-800 leading-relaxed">
            This event requires organizer approval. You do not need to pay upfront now. Once your application is reviewed and approved, you will receive an approval email with a payment link to complete your ticket purchase.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-white/70 border border-gray-200 rounded-2xl">
            <div>
              <h2 className="font-serif font-bold text-lg text-black flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#63474D]" />
                Payment &amp; Ticket Admission
              </h2>
              <p className="text-xs text-gray-600 mt-0.5">
                Send payment to the organizer's account below and submit your reference or screenshot.
              </p>
            </div>
            <div className="bg-[#63474D] text-white px-4 py-2 rounded-xl text-center self-start sm:self-auto shrink-0 shadow-xs">
              <span className="text-[10px] uppercase font-bold tracking-wider opacity-80 block">
                Total Due
              </span>
              <span className="text-lg font-extrabold">{event.ticketPrice} ETB</span>
            </div>
          </div>

          <CheckoutPaymentDestinations
            paymentMethods={event.paymentMethods}
            selectedDestinationIndex={selectedDestinationIndex}
            setSelectedDestinationIndex={setSelectedDestinationIndex}
            copiedIndex={copiedIndex}
            onCopyAccount={onCopyAccount}
          />

          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-black">
                Step 2: Submit Payment Evidence for Verification
              </label>
              <span className="text-[10px] text-gray-500 font-medium">
                Links.et Real-time Bank Verification
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100/80 rounded-2xl border border-gray-200">
              <button
                type="button"
                onClick={() => setPaymentOption('reference')}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  paymentOption === 'reference'
                    ? 'bg-white text-black shadow-xs'
                    : 'text-gray-600 hover:text-black'
                }`}
              >
                <FileText className="w-4 h-4 text-[#63474D]" />
                <span>Option A: Reference / URL</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentOption('screenshot')}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  paymentOption === 'screenshot'
                    ? 'bg-white text-black shadow-xs'
                    : 'text-gray-600 hover:text-black'
                }`}
              >
                <UploadCloud className="w-4 h-4 text-[#63474D]" />
                <span>Option B: Screenshot</span>
              </button>
            </div>

            {paymentOption === 'reference' ? (
              <div className="p-4 bg-white/70 border border-gray-200 rounded-2xl space-y-2 animate-fade-in">
                <label className="block text-xs font-bold text-black">
                  Transaction Reference Code or Bank Receipt URL{' '}
                  <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="e.g. 100098765432 or https://telebirr.et/... or https://apps.cbe.com.et:2018/..."
                  className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs font-mono text-black placeholder:font-sans placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#63474D]"
                />
                <p className="text-[11px] text-gray-500 leading-relaxed">
                  💡 <strong>Supported formats:</strong> Telebirr 10-character transaction reference code, or full bank web confirmation URL for CBE, Telebirr, Awash, or BOA. Links.et verifies the transaction amount ({event.ticketPrice} ETB) directly with the bank ledger.
                </p>
              </div>
            ) : (
              <div className="p-4 bg-white/70 border border-gray-200 rounded-2xl space-y-3 animate-fade-in">
                <label className="block text-xs font-bold text-black">
                  Upload Payment Receipt Screenshot <span className="text-red-600">*</span>
                </label>

                <div className="space-y-2">
                  <label className="border-2 border-dashed border-gray-300 hover:border-[#63474D] rounded-2xl p-4 text-center block cursor-pointer bg-white transition-colors">
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/jpg"
                      onChange={onScreenshotSelect}
                      className="hidden"
                    />
                    <div className="flex flex-col items-center justify-center gap-1.5 py-1">
                      <div className="w-9 h-9 rounded-full bg-[#63474D]/10 text-[#63474D] flex items-center justify-center">
                        <UploadCloud className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold text-[#63474D]">
                        {screenshotFile
                          ? 'Change receipt screenshot'
                          : 'Click to upload receipt screenshot'}
                      </span>
                      <span className="text-[10px] text-gray-500">PNG, JPG, or WEBP (Max 5MB)</span>
                    </div>
                  </label>

                  {isUploadingScreenshot && (
                    <div className="flex items-center gap-2 text-[11px] text-[#63474D] font-semibold py-1">
                      <span className="w-3.5 h-3.5 border-2 border-[#63474D] border-t-transparent rounded-full animate-spin" />
                      <span>Optimizing image and preparing verification payload...</span>
                    </div>
                  )}

                  {screenshotPreview && (
                    <div className="p-3 bg-white rounded-xl border border-gray-200 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-black truncate max-w-xs">
                          📎 {screenshotFile?.name || 'receipt_screenshot'}
                        </span>
                        <button
                          type="button"
                          onClick={onClearScreenshot}
                          className="text-red-500 hover:text-red-700 text-[11px] font-bold cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="w-full max-h-48 rounded-lg overflow-hidden border border-gray-100 flex items-center justify-center bg-gray-50">
                        <img
                          src={screenshotPreview}
                          alt="Receipt Screenshot Preview"
                          className="max-h-48 w-auto object-contain"
                        />
                      </div>
                    </div>
                  )}

                  <div className="p-2.5 bg-amber-50/70 border border-amber-200/80 rounded-xl text-[11px] text-amber-900 leading-relaxed">
                    🛡️ <strong>Automated OCR &amp; Bank Validation:</strong> Links.et scans this receipt image to extract the banking reference token and validates the transaction with the bank network. Unconfirmed or manipulated screenshots are rejected automatically.
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

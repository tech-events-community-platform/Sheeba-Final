import React from 'react';
import { ChevronDown, ChevronUp, ExternalLink, Eye, FileText, ShieldCheck, UploadCloud } from 'lucide-react';
import type { IBoothReceipt, IExhibitorBooth } from '../../../types/exhibitor';

interface BoothPaymentEvidenceStepProps {
  booth: IExhibitorBooth;
  paymentOption: 'screenshot' | 'reference';
  paymentReference: string;
  screenshotFile: File | null;
  screenshotPreview: string | null;
  isUploadingScreenshot: boolean;
  boothReceipts: IBoothReceipt[];
  isReceiptHistoryExpanded: boolean;
  onSelectPaymentOption: (opt: 'screenshot' | 'reference') => void;
  onPaymentReferenceChange: (val: string) => void;
  onScreenshotSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClearScreenshot: () => void;
  onToggleHistory: () => void;
}

export const BoothPaymentEvidenceStep: React.FC<BoothPaymentEvidenceStepProps> = ({
  booth, paymentOption, paymentReference, screenshotFile, screenshotPreview, isUploadingScreenshot,
  boothReceipts, isReceiptHistoryExpanded, onSelectPaymentOption, onPaymentReferenceChange,
  onScreenshotSelect, onClearScreenshot, onToggleHistory,
}) => (
  <>
    <div className="space-y-3 pt-2 border-t border-gray-100">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold uppercase tracking-wider text-[#2D1F23]">
          Step 2: Submit Payment Evidence for Verification
        </label>
        <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
          <ShieldCheck className="w-3 h-3" />Links.et Real-time Verification
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100/80 rounded-2xl border border-gray-200">
        <button type="button" onClick={() => onSelectPaymentOption('screenshot')} className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${paymentOption === 'screenshot' ? 'bg-white text-[#2D1F23] shadow-xs' : 'text-gray-600 hover:text-black'}`}>
          <UploadCloud className="w-4 h-4 text-[#63474D]" /><span>Option A: Upload Screenshot</span>
        </button>
        <button type="button" onClick={() => onSelectPaymentOption('reference')} className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${paymentOption === 'reference' ? 'bg-white text-[#2D1F23] shadow-xs' : 'text-gray-600 hover:text-black'}`}>
          <FileText className="w-4 h-4 text-[#63474D]" /><span>Option B: Reference / URL</span>
        </button>
      </div>

      {paymentOption === 'screenshot' ? (
        <div className="p-4 bg-white/70 border border-gray-200 rounded-2xl space-y-3 animate-fade-in">
          <label className="block text-xs font-bold text-[#2D1F23]">Upload Payment Receipt Screenshot <span className="text-red-600">*</span></label>
          <div className="space-y-2">
            <label className="border-2 border-dashed border-gray-300 hover:border-[#63474D] rounded-2xl p-4 text-center block cursor-pointer bg-[#FAF7F5] transition-colors">
              <input type="file" accept="image/png,image/jpeg,image/webp,image/jpg" onChange={onScreenshotSelect} className="hidden" />
              <div className="flex flex-col items-center justify-center gap-1.5 py-1">
                <div className="w-9 h-9 rounded-full bg-[#63474D]/10 text-[#63474D] flex items-center justify-center"><UploadCloud className="w-5 h-5" /></div>
                <span className="text-xs font-bold text-[#63474D]">{screenshotFile ? 'Change receipt screenshot' : 'Click to upload receipt screenshot'}</span>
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
                  <span className="font-semibold text-[#2D1F23] truncate max-w-xs">📎 {screenshotFile?.name || 'receipt_screenshot'}</span>
                  <button type="button" onClick={onClearScreenshot} className="text-red-500 hover:text-red-700 text-[11px] font-bold cursor-pointer">Remove</button>
                </div>
                <div className="w-full max-h-48 rounded-lg overflow-hidden border border-gray-100 flex items-center justify-center bg-gray-50">
                  <img src={screenshotPreview} alt="Receipt preview" className="max-h-48 object-contain" />
                </div>
              </div>
            )}

            <p className="text-[11px] text-gray-500 leading-relaxed">
              💡 <strong>Links.et Automated Bank Verification:</strong> Links.et extracts the transfer reference, recipient account, and amount ({booth.totalFinalAmount.toLocaleString()} ETB) from the screenshot and confirms clearance directly with the bank ledger.
            </p>
          </div>
        </div>
      ) : (
        <div className="p-4 bg-white/70 border border-gray-200 rounded-2xl space-y-2 animate-fade-in">
          <label className="block text-xs font-bold text-[#2D1F23]">Transaction Reference Code or Bank Receipt URL <span className="text-red-600">*</span></label>
          <input
            type="text"
            value={paymentReference}
            onChange={(e) => onPaymentReferenceChange(e.target.value)}
            placeholder="e.g. 100098765432 or https://telebirr.et/... or https://apps.cbe.com.et:2018/..."
            className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs font-mono text-black placeholder:font-sans placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#63474D]"
          />
          <p className="text-[11px] text-gray-500 leading-relaxed">
            💡 <strong>Supported formats:</strong> Telebirr 10-character transaction reference code, or full bank web confirmation URL for CBE, Telebirr, Awash, or BOA. Links.et verifies the transaction amount ({booth.totalFinalAmount.toLocaleString()} ETB) directly with the bank ledger.
          </p>
        </div>
      )}
    </div>

    {boothReceipts.length > 0 && (
      <div className="pt-2 border-t border-gray-100">
        <button type="button" onClick={onToggleHistory} className="flex items-center justify-between w-full text-xs font-bold text-[#63474D] hover:underline cursor-pointer py-1">
          <span>Receipt History ({boothReceipts.length} record{boothReceipts.length === 1 ? '' : 's'})</span>
          {isReceiptHistoryExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {isReceiptHistoryExpanded && (
          <div className="space-y-2 pt-2">
            {boothReceipts.map((rec) => (
              <div key={rec.id} className="p-3 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#2D1F23]">Ref: {rec.transactionReference || rec.transactionId}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${rec.status === 'SETTLED' ? 'bg-emerald-100 text-emerald-800' : rec.status === 'FAILED' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}`}>
                      {rec.status === 'SETTLED' ? 'Verified' : rec.status === 'FAILED' ? 'Rejected' : 'Pending'}
                    </span>
                  </div>
                  <span className="text-[10px] text-gray-400">{new Date(rec.createdAt).toLocaleDateString()}</span>
                </div>
                {rec.failureReason && (
                  <div className="text-[11px] text-red-700 bg-red-50 p-2 rounded-lg border border-red-200">
                    <strong>Rejection Reason:</strong> {rec.failureReason}
                  </div>
                )}
                <div className="flex items-center justify-between text-[11px] pt-0.5">
                  <span className="text-gray-500 capitalize">{rec.paymentMethod || 'Manual transfer'}</span>
                  {rec.screenshotUrl && (
                    <a href={rec.screenshotUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#63474D] font-bold hover:underline">
                      <Eye className="w-3 h-3" /><span>View Receipt File</span><ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    )}
  </>
);

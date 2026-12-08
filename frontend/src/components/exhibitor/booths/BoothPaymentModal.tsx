import React from 'react';
import { AlertCircle, CheckCircle2, CreditCard, ShieldCheck, X } from 'lucide-react';
import { Button } from '../../ui/Button';
import type { IBoothReceipt, IExhibitorBooth } from '../../../types/exhibitor';
import { BoothPaymentDestinations } from './BoothPaymentDestinations';
import { BoothPaymentEvidenceStep } from './BoothPaymentEvidenceStep';

interface BoothPaymentModalProps {
  booth: IExhibitorBooth | null;
  selectedDestinationIndex: number;
  copiedIndex: number | null;
  paymentOption: 'screenshot' | 'reference';
  paymentReference: string;
  screenshotFile: File | null;
  screenshotPreview: string | null;
  screenshotBase64: string | null;
  isUploadingScreenshot: boolean;
  boothReceipts: IBoothReceipt[];
  isReceiptHistoryExpanded: boolean;
  isProcessingPayment: boolean;
  paymentError: string | null;
  paymentSuccess: string | null;
  onClose: () => void;
  onSelectDestination: (idx: number) => void;
  onCopyAccount: (accountNum: string, idx: number) => void;
  onSelectPaymentOption: (opt: 'screenshot' | 'reference') => void;
  onPaymentReferenceChange: (val: string) => void;
  onScreenshotSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClearScreenshot: () => void;
  onToggleHistory: () => void;
  onConfirmPayment: () => void;
}

export const BoothPaymentModal: React.FC<BoothPaymentModalProps> = ({
  booth, selectedDestinationIndex, copiedIndex, paymentOption, paymentReference, screenshotFile,
  screenshotPreview, screenshotBase64, isUploadingScreenshot, boothReceipts, isReceiptHistoryExpanded,
  isProcessingPayment, paymentError, paymentSuccess, onClose, onSelectDestination, onCopyAccount,
  onSelectPaymentOption, onPaymentReferenceChange, onScreenshotSelect, onClearScreenshot,
  onToggleHistory, onConfirmPayment,
}) => {
  if (!booth) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 space-y-5 shadow-2xl border border-gray-100 relative max-h-[90vh] overflow-y-auto">
        <button type="button" onClick={onClose} className="absolute right-5 top-5 text-gray-400 hover:text-gray-600 cursor-pointer"><X className="w-5 h-5" /></button>

        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-900 border border-indigo-200 uppercase tracking-wider">
            <CreditCard className="w-3 h-3 text-indigo-600" /><span>Application approved — payment required</span>
          </span>
          <h3 className="font-serif font-black text-xl text-[#2D1F23]">Booth Payment &amp; Receipt Verification</h3>
          <p className="text-xs text-gray-500"><strong className="text-[#2D1F23]">{booth.eventTitle}</strong> • {booth.spaceSqm} m² Approved Space</p>
        </div>

        <div className="bg-[#FAF7F5] p-4 rounded-2xl border border-gray-100 space-y-2 text-xs">
          <div className="flex justify-between text-gray-600"><span>Requested Space:</span><span className="font-bold text-[#2D1F23]">{booth.spaceSqm} m²</span></div>
          <div className="flex justify-between text-gray-600"><span>Organizer Base Rate:</span><span>{(booth.organizerPricePerSqm || 0).toLocaleString()} ETB / m²</span></div>
          <div className="flex justify-between text-gray-600"><span>Organizer Amount:</span><span>{(booth.totalOrganizerAmount || 0).toLocaleString()} ETB</span></div>
          <div className="flex justify-between text-gray-600"><span>Sheeba Platform Cut ({booth.sheebaCutPercent || 30}%):</span><span>{(booth.totalCutAmount || 0).toLocaleString()} ETB</span></div>
          <div className="pt-2 border-t border-gray-200 flex justify-between text-sm font-bold text-[#2D1F23]">
            <span>Total Amount to Pay:</span><span className="text-emerald-700">{(booth.totalFinalAmount || 0).toLocaleString()} ETB</span>
          </div>
        </div>

        <BoothPaymentDestinations
          booth={booth}
          selectedDestinationIndex={selectedDestinationIndex}
          copiedIndex={copiedIndex}
          onSelectDestination={onSelectDestination}
          onCopyAccount={onCopyAccount}
        />

        <BoothPaymentEvidenceStep
          booth={booth}
          paymentOption={paymentOption}
          paymentReference={paymentReference}
          screenshotFile={screenshotFile}
          screenshotPreview={screenshotPreview}
          isUploadingScreenshot={isUploadingScreenshot}
          boothReceipts={boothReceipts}
          isReceiptHistoryExpanded={isReceiptHistoryExpanded}
          onSelectPaymentOption={onSelectPaymentOption}
          onPaymentReferenceChange={onPaymentReferenceChange}
          onScreenshotSelect={onScreenshotSelect}
          onClearScreenshot={onClearScreenshot}
          onToggleHistory={onToggleHistory}
        />

        {paymentError && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-800 flex items-start gap-2.5 animate-fade-in shadow-2xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" /><span className="leading-relaxed font-medium">{paymentError}</span>
          </div>
        )}

        {paymentSuccess && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-start gap-2.5 animate-fade-in shadow-2xs">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" /><span className="leading-relaxed font-medium">{paymentSuccess}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
          <Button variant="outline" size="sm" onClick={onClose} disabled={isProcessingPayment}>Close</Button>
          <Button
            variant="primary"
            size="sm"
            isLoading={isProcessingPayment}
            disabled={isProcessingPayment || (paymentOption === 'screenshot' && !screenshotFile && !screenshotBase64) || (paymentOption === 'reference' && !paymentReference.trim())}
            icon={<ShieldCheck className={`w-3.5 h-3.5 ${isProcessingPayment ? 'animate-spin' : ''}`} />}
            onClick={onConfirmPayment}
          >
            {isProcessingPayment ? 'Verifying with Links.et...' : 'Verify & Confirm Payment'}
          </Button>
        </div>
      </div>
    </div>
  );
};

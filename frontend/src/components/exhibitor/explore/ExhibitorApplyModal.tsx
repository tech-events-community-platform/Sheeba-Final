import React from 'react';
import { AlertCircle, Check, HelpCircle, X } from 'lucide-react';
import { Button } from '../../ui/Button';
import type { RegistrationQuestion } from '../../../types/event';
import { formatPhoneInput } from '../../../utils/phone';

interface ExhibitorApplyModalProps {
  applyingCall: any | null;
  isFixedPricing: boolean;
  calculatedTotalAmount: number;
  businessName: string;
  category: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  spaceRequested: number;
  showcaseDescription: string;
  specialRequirements: string;
  questionAnswers: Record<string, any>;
  isSubmitting: boolean;
  modalError: string | null;
  onClose: () => void;
  onBusinessNameChange: (val: string) => void;
  onCategoryChange: (val: string) => void;
  onContactNameChange: (val: string) => void;
  onContactEmailChange: (val: string) => void;
  onContactPhoneChange: (val: string) => void;
  onSpaceRequestedChange: (val: number) => void;
  onShowcaseDescriptionChange: (val: string) => void;
  onSpecialRequirementsChange: (val: string) => void;
  onQuestionAnswersChange: (val: Record<string, any>) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const ExhibitorApplyModal: React.FC<ExhibitorApplyModalProps> = ({
  applyingCall, isFixedPricing, calculatedTotalAmount, businessName, category, contactName,
  contactEmail, contactPhone, spaceRequested, showcaseDescription, specialRequirements,
  questionAnswers, isSubmitting, modalError, onClose, onBusinessNameChange, onCategoryChange,
  onContactNameChange, onContactEmailChange, onContactPhoneChange, onSpaceRequestedChange,
  onShowcaseDescriptionChange, onSpecialRequirementsChange, onQuestionAnswersChange, onSubmit,
}) => {
  if (!applyingCall) return null;
  const isComplimentary = applyingCall.isPaid === false || (applyingCall as any).is_paid === false || applyingCall.pricingMode === 'free';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div onClick={() => !isSubmitting && onClose()} className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" />
      <div className="relative bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-gray-100 z-10 space-y-5 animate-fade-in max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between pb-3 border-b border-gray-100">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">Request to Exhibit</span>
            <h3 className="font-serif font-bold text-xl text-[#2D1F23]">{applyingCall.eventTitle}</h3>
            <p className="text-xs text-gray-500">
              {isComplimentary
                ? 'Complimentary exhibition space (No fees charged)'
                : isFixedPricing
                ? `Fixed Fee: ${applyingCall.finalFixedFee.toLocaleString()} ETB (all-inclusive flat rate)`
                : `Rate: ${applyingCall.finalPricePerSqm.toLocaleString()} ETB / m² (Sheeba platform fee included)`}
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 text-gray-400 hover:text-black rounded-lg cursor-pointer"><X className="w-4 h-4" /></button>
        </div>

        {modalError && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" /><span>{modalError}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Business / Company Name *</label>
              <input type="text" required value={businessName} onChange={(e) => onBusinessNameChange(e.target.value)} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Category *</label>
              <input type="text" required value={category} onChange={(e) => onCategoryChange(e.target.value)} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Contact Person Name *</label>
              <input type="text" required value={contactName} onChange={(e) => onContactNameChange(e.target.value)} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Contact Email *</label>
              <input type="email" required value={contactEmail} onChange={(e) => onContactEmailChange(e.target.value)} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Phone Number</label>
              <input type="tel" maxLength={10} placeholder="0912345678" value={contactPhone} onChange={(e) => onContactPhoneChange(formatPhoneInput(e.target.value))} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Requested Floor Space (m²) *</label>
              <input type="number" min={1} max={applyingCall.spaceRemaining || 100} step={0.5} required value={spaceRequested} onChange={(e) => onSpaceRequestedChange(Number(e.target.value))} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
            </div>
          </div>

          <div className="p-3.5 bg-emerald-50/80 border border-emerald-200 rounded-2xl space-y-1">
            <span className="text-[10px] uppercase font-bold text-emerald-800">
              {isComplimentary ? 'Exhibition Fee' : isFixedPricing ? 'Fixed Exhibitor Fee' : 'Calculated Price'}
            </span>
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-emerald-900 font-medium">
                {isComplimentary
                  ? `Complimentary Space (${spaceRequested} m² requested)`
                  : isFixedPricing
                  ? 'Flat Rate per Booth'
                  : `${spaceRequested} m² × ${applyingCall.finalPricePerSqm.toLocaleString()} ETB`}
              </span>
              <span className="font-serif font-extrabold text-lg text-emerald-950">
                {isComplimentary ? 'Free (0 ETB)' : `${calculatedTotalAmount.toLocaleString()} ETB`}
              </span>
            </div>
            <p className="text-[10px] text-emerald-700">
              {isComplimentary
                ? 'Zero payment required. The organizer will review your showcase details and assign your booth.'
                : 'Zero upfront payment. Payment is only requested after the organizer reviews and accepts your application.'}
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">What will you be showcasing at your booth? *</label>
            <textarea rows={2} required placeholder="Describe your product demo, hardware, software, or promotional materials..." value={showcaseDescription} onChange={(e) => onShowcaseDescriptionChange(e.target.value)} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] resize-none" />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">Special Requirements or Specifications (Optional)</label>
            <textarea rows={2} placeholder="e.g. 220V power outlets, corner booth preference, table setup..." value={specialRequirements} onChange={(e) => onSpecialRequirementsChange(e.target.value)} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] resize-none" />
          </div>

          {applyingCall.customQuestions?.length > 0 && (
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200/80 space-y-3">
              <span className="text-xs font-bold text-[#2D1F23] flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-[#63474D]" />Organizer Application Questions
              </span>
              {applyingCall.customQuestions.map((q: RegistrationQuestion) => {
                const isReq = q.isRequired ?? (q as any).required;
                const qText = q.questionText || (q as any).question || 'Question';
                const isSelect = q.type === 'select' || q.type === 'dropdown' || q.type === 'choice';
                return (
                  <div key={q.id} className="space-y-1">
                    <label className="block text-xs font-semibold text-gray-700">{qText} {isReq && <span className="text-red-500">*</span>}</label>
                    {isSelect ? (
                      <select required={isReq} value={questionAnswers[q.id] || ''} onChange={(e) => onQuestionAnswersChange({ ...questionAnswers, [q.id]: e.target.value })} className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]">
                        <option value="">Select an option...</option>
                        {q.options?.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                    ) : (
                      <input type={q.type || 'text'} required={isReq} value={questionAnswers[q.id] || ''} onChange={(e) => onQuestionAnswersChange({ ...questionAnswers, [q.id]: e.target.value })} className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-3">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50 cursor-pointer">Cancel</button>
            <Button type="submit" isLoading={isSubmitting} variant="primary" size="sm" icon={<Check className="w-3.5 h-3.5" />}>Submit Request</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

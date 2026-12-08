import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Mail, Phone, User, X } from 'lucide-react';
import type { Event, RegistrationQuestion } from '../../types/event';
import { api } from '../../services/api';
import { Button } from '../ui/Button';
import { uploadToCloudinary } from '../../utils/cloudinary';
import { formatPhoneInput } from '../../utils/phone';
import { ManualQuestionInputList } from './manual-add/ManualQuestionInputList';
import { ManualPaymentSection } from './manual-add/ManualPaymentSection';

interface ManualAddAttendeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: Event;
  onSuccess: (message: string) => void;
}

export const ManualAddAttendeeModal: React.FC<ManualAddAttendeeModalProps> = ({ isOpen, onClose, event, onSuccess }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [paymentOption, setPaymentOption] = useState<'verified' | 'pending'>(event.isPaid ? 'verified' : 'pending');
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [isUploadingFile, setIsUploadingFile] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const customQuestions: RegistrationQuestion[] = Array.isArray(event.customQuestions) ? event.customQuestions : [];

  const handleFileUpload = async (qId: string, file: File) => {
    setIsUploadingFile((p) => ({ ...p, [qId]: true })); setErrorMessage(null);
    try {
      const url = await uploadToCloudinary(file);
      setAnswers((p) => ({ ...p, [qId]: url }));
    } catch (err: any) { setErrorMessage(err.message || 'File upload failed.'); }
    finally { setIsUploadingFile((p) => ({ ...p, [qId]: false })); }
  };

  const handleScreenshotUpload = async (file: File) => {
    setIsUploadingFile((p) => ({ ...p, screenshot: true })); setErrorMessage(null);
    try { setScreenshotUrl(await uploadToCloudinary(file)); }
    catch (err: any) { setErrorMessage(err.message || 'Payment receipt upload failed.'); }
    finally { setIsUploadingFile((p) => ({ ...p, screenshot: false })); }
  };

  const validateAndSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setErrorMessage(null);
    const cleanName = name.trim(), cleanEmail = email.trim(), cleanPhone = phone.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanName) { setErrorMessage('Please provide the attendee’s full name.'); return; }
    if (!cleanEmail || !emailRegex.test(cleanEmail)) { setErrorMessage('Please provide a valid email address.'); return; }

    for (const q of customQuestions) {
      const qVal = answers[q.id];
      const isFilled = typeof qVal === 'string' ? qVal.trim().length > 0 : Array.isArray(qVal) ? qVal.length > 0 : qVal !== undefined && qVal !== null && qVal !== '';
      if (q.isRequired && !isFilled) { setErrorMessage(`Please provide an answer for required question: "${q.questionText}"`); return; }
      if (isFilled && q.type === 'email' && typeof qVal === 'string' && !emailRegex.test(qVal.trim())) {
        setErrorMessage(`Please enter a valid email for question: "${q.questionText}"`); return;
      }
    }

    if (event.isPaid && event.ticketPrice > 0 && paymentOption === 'verified' && !paymentReference.trim() && !screenshotUrl.trim()) {
      setErrorMessage('Please enter a bank transaction reference or upload a payment receipt screenshot.'); return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.checkIn.addManualAttendee({
        eventId: event.id, name: cleanName, email: cleanEmail, phone: cleanPhone || undefined, answers,
        paymentReference: paymentOption === 'verified' ? paymentReference.trim() || undefined : undefined,
        paymentMethod: paymentOption === 'verified' ? paymentMethod || undefined : undefined,
        screenshotUrl: paymentOption === 'verified' ? screenshotUrl || undefined : undefined,
        paymentStatus: event.isPaid ? (paymentOption === 'verified' ? 'settled' : 'unsettled') : 'settled',
      });
      onSuccess(res.message); onClose();
    } catch (err: any) {
      console.error('Manual registration submission error:', err);
      setErrorMessage(err.message || 'Failed to complete manual registration.');
    } finally { setIsSubmitting(false); }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div onClick={() => !isSubmitting && onClose()} className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" />
      <div className="relative bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-gray-100 z-10 space-y-6 animate-fade-in max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between pb-3 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#63474D] bg-[#63474D]/10 px-2 py-0.5 rounded-full">Manual Registration</span>
              {event.isPaid
                ? <span className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">Paid Event • {event.ticketPrice} ETB</span>
                : <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">Free Event</span>}
            </div>
            <h3 className="font-serif font-bold text-xl text-[#2D1F23] mt-1">Register Attendee Manually</h3>
            <p className="text-xs text-gray-500 mt-0.5">{event.title} • Registers attendee, collects form responses, and dispatches automated invitation & access link</p>
          </div>
          <button type="button" onClick={onClose} disabled={isSubmitting} className="p-1 rounded-xl text-gray-400 hover:text-black hover:bg-gray-100 cursor-pointer"><X className="w-5 h-5" /></button>
        </div>

        {errorMessage && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" /><span className="font-medium">{errorMessage}</span>
          </div>
        )}

        <form onSubmit={validateAndSubmit} className="space-y-6">
          <div className="space-y-3.5">
            <h4 className="text-xs font-bold text-[#63474D] uppercase tracking-wider flex items-center gap-1.5"><User className="w-3.5 h-3.5" />1. Attendee Basic Details</h4>
            <div>
              <label className="block text-xs font-semibold text-[#2D1F23] mb-1">Full Name <span className="text-red-500">*</span></label>
              <input type="text" required placeholder="e.g. Abebe Bikila" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#2D1F23] mb-1 flex items-center gap-1"><Mail className="w-3 h-3 text-[#63474D]" />Email Address <span className="text-red-500">*</span></label>
                <input type="email" required placeholder="e.g. abebe@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2D1F23] mb-1 flex items-center gap-1"><Phone className="w-3 h-3 text-[#63474D]" />Phone Number</label>
                <input type="tel" maxLength={10} placeholder="0912345678" value={phone} onChange={(e) => setPhone(formatPhoneInput(e.target.value))} className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
              </div>
            </div>
          </div>

          <ManualQuestionInputList
            customQuestions={customQuestions} answers={answers} isUploadingFile={isUploadingFile}
            onAnswerChange={(qId, val) => setAnswers((p) => ({ ...p, [qId]: val }))} onFileUpload={handleFileUpload}
          />

          {event.isPaid && event.ticketPrice > 0 && (
            <ManualPaymentSection
              ticketPrice={event.ticketPrice} paymentOption={paymentOption} setPaymentOption={setPaymentOption}
              paymentReference={paymentReference} setPaymentReference={setPaymentReference} paymentMethod={paymentMethod}
              setPaymentMethod={setPaymentMethod} screenshotUrl={screenshotUrl}
              isUploadingScreenshot={Boolean(isUploadingFile.screenshot)} onUploadScreenshot={handleScreenshotUpload}
            />
          )}

          <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-2xl text-[11px] text-emerald-900 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>If this email belongs to an existing Sheeba user, they will receive a registration confirmation email and can access their pass via their existing password. If this email is new, a secure account setup link will be emailed to them.</span>
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-3">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50 cursor-pointer">Cancel</button>
            <Button type="submit" isLoading={isSubmitting} variant="primary" className="px-5 py-2 text-xs font-bold">Complete Registration</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

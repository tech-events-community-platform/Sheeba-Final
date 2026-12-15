import React from 'react';
import { AlertCircle, CheckCircle2, Send } from 'lucide-react';

interface ContactFormData {
  name: string;
  email: string;
  message: string;
}

interface Props {
  formData: ContactFormData;
  setFormData: React.Dispatch<React.SetStateAction<ContactFormData>>;
  submitted: boolean;
  loading: boolean;
  errorMessage: string | null;
  submitLabel?: string;
  onSubmit: (e: React.FormEvent) => void;
  onReset: () => void;
}

export const ContactFormCard: React.FC<Props> = ({
  formData,
  setFormData,
  submitted,
  loading,
  errorMessage,
  submitLabel = 'Send Message',
  onSubmit,
  onReset,
}) => (
  <div className="lg:col-span-7">
    {submitted ? (
      <div className="text-center py-8 space-y-5 animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-emerald-50 border-2 border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div className="space-y-1.5 max-w-md mx-auto">
          <h3 className="font-serif text-2xl font-bold text-[#2D1F23]">Message Dispatched!</h3>
          <p className="text-sm text-gray-600">
            Thank you, <strong className="text-[#2D1F23]">{formData.name}</strong>. We received your message and will reply to{' '}
            <span className="text-[#63474D] font-medium">{formData.email}</span> soon.
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="px-6 py-2.5 rounded-full bg-[#FAF7F5] border border-[#E8DDD7] text-[#2D1F23] font-bold text-xs hover:bg-[#F3EAE6] transition-all cursor-pointer"
        >
          Send Another Message
        </button>
      </div>
    ) : (
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1">
          <input
            id="contact-name"
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Your Name"
            className="w-full px-4 py-3 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-sm text-[#2D1F23] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#63474D] focus:bg-white transition-all"
          />
        </div>

        <div className="space-y-1">
          <input
            id="contact-email"
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="Your Email Address"
            className="w-full px-4 py-3 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-sm text-[#2D1F23] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#63474D] focus:bg-white transition-all"
          />
        </div>

        <div className="space-y-1">
          <textarea
            id="contact-message"
            required
            rows={5}
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            placeholder="Write your message here..."
            className="w-full px-4 py-3 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-sm text-[#2D1F23] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#63474D] focus:bg-white transition-all resize-y min-h-[120px]"
          />
        </div>

        {errorMessage && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-8 py-3 rounded-full bg-[#63474D] hover:bg-[#523a3f] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <span>{submitLabel}</span>
                <Send className="w-4 h-4 text-[#FFA686]" />
              </>
            )}
          </button>
        </div>
      </form>
    )}
  </div>
);

import React, { useState } from 'react';
import { Check, Clock, Copy, Mail, MapPin } from 'lucide-react';
import { DEFAULT_LANDING_CONTENT } from '../../config/landingDefaults';
import { submitContactMessage } from '../../services/api';
import type { ContactSectionContent } from '../../types/landing';
import FadeIn from '../FadeIn';
import { ContactFormCard } from './ContactFormCard';

interface ContactUsSectionProps {
  id?: string;
  isStandalone?: boolean;
  content?: ContactSectionContent;
}

export const ContactUsSection: React.FC<ContactUsSectionProps> = ({
  id = 'contact',
  content = DEFAULT_LANDING_CONTENT.contact,
}) => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const teamEmail = content.teamEmail;

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(teamEmail);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!formData.name.trim()) {
      setErrorMessage('Please enter your name.');
      return;
    }
    if (!formData.email.trim() || !formData.email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (!formData.message.trim() || formData.message.trim().length < 5) {
      setErrorMessage('Please write your message.');
      return;
    }

    try {
      setLoading(true);
      await submitContactMessage({
        name: formData.name.trim(),
        email: formData.email.trim(),
        category: 'General Inquiry',
        message: formData.message.trim(),
      });
      setSubmitted(true);
    } catch (err: any) {
      console.error('Contact submission error:', err);
      setErrorMessage(
        err?.message || 'Failed to send message. Please try again or reach out directly at ' + teamEmail
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({ name: '', email: '', message: '' });
    setSubmitted(false);
    setErrorMessage(null);
  };

  return (
    <section id={id} className="scroll-mt-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <FadeIn direction="up">
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12 space-y-3">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#2D1F23] tracking-tight">
            {content.headingLead} <span className="text-[#63474D]">{content.headingHighlight}</span>
          </h2>
          <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto leading-relaxed">
            {content.subtitle}
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#E8DDD7] p-6 sm:p-10 lg:p-12 shadow-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-2">
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#2D1F23]">
                  {content.cardTitle}
                </h3>
                <p className="text-sm text-[#756366] leading-relaxed">
                  {content.cardDescription}
                </p>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF7F5] border border-[#E8DDD7] space-y-2">
                <div className="flex items-center justify-between text-xs text-[#756366]">
                  <span className="flex items-center gap-1.5 font-semibold text-[#63474D]">
                    <Mail className="w-3.5 h-3.5 text-[#FFA686]" />
                    <span>{content.emailLabel}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#63474D] hover:text-[#2D1F23] transition-colors cursor-pointer px-2 py-0.5 rounded bg-white border border-[#E8DDD7]"
                    title="Copy email address"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span className="text-emerald-700 font-bold">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <a
                  href={`mailto:${teamEmail}`}
                  className="block text-sm sm:text-base font-bold text-[#2D1F23] hover:text-[#63474D] transition-colors break-all"
                >
                  {teamEmail}
                </a>
              </div>

              <div className="space-y-3 pt-1 text-xs sm:text-sm text-[#756366]">
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#63474D] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#2D1F23]">{content.responseTitle}</p>
                    <p className="text-xs text-[#756366]">{content.responseDescription}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#63474D] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#2D1F23]">{content.locationTitle}</p>
                    <p className="text-xs text-[#756366]">{content.locationDescription}</p>
                  </div>
                </div>
              </div>
            </div>

            <ContactFormCard
              formData={formData}
              setFormData={setFormData}
              submitted={submitted}
              loading={loading}
              errorMessage={errorMessage}
              submitLabel={content.submitLabel}
              onSubmit={handleSubmit}
              onReset={handleReset}
            />
          </div>
        </div>
      </FadeIn>
    </section>
  );
};

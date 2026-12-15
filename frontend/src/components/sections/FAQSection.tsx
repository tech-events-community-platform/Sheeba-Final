import React, { useState } from 'react';
import FadeIn from '../FadeIn';
import { ChevronDown } from 'lucide-react';
import { DEFAULT_LANDING_CONTENT } from '../../config/landingDefaults';
import type { FaqSectionContent } from '../../types/landing';

interface FAQSectionProps {
  content?: FaqSectionContent;
}

export const FAQSection: React.FC<FAQSectionProps> = ({ content = DEFAULT_LANDING_CONTENT.faq }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const faqs = content.items;

  const toggleIndex = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-28">
      <FadeIn direction="up">
        {/* Simple & Clean Header */}
        <div className="text-center space-y-3 mb-10 sm:mb-12">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2D1F23] tracking-tight">
            {content.heading}
          </h2>
          <p className="text-sm sm:text-base text-[#756366] max-w-xl mx-auto leading-relaxed">
            {content.subtitle}
          </p>
        </div>

        {/* Simplistic Accordion */}
        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={faq.id || faq.question}
                className="bg-white border border-[#E8DDD7] rounded-2xl overflow-hidden transition-all duration-200 hover:border-[#AA767C]/50"
              >
                <button
                  type="button"
                  onClick={() => toggleIndex(index)}
                  className="w-full flex items-center justify-between gap-4 p-5 sm:p-6 text-left cursor-pointer focus:outline-none"
                  aria-expanded={isOpen}
                >
                  <span className="font-serif font-bold text-base sm:text-lg text-[#2D1F23]">
                    {faq.question}
                  </span>
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${
                      isOpen
                        ? 'bg-[#63474D] text-white rotate-180'
                        : 'bg-[#FAF7F5] text-[#756366] border border-[#E8DDD7]'
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-0 text-xs sm:text-sm text-[#756366] leading-relaxed border-t border-gray-50 animate-fade-in">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </FadeIn>
    </section>
  );
};

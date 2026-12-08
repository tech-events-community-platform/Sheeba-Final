import React from 'react';
import { Sliders } from 'lucide-react';
import type { ISponsorQuestionnaire } from '../../../types/sponsorship';

interface SponsorReportQuestionnaireSectionProps {
  questionnaire: ISponsorQuestionnaire | null;
  onConfigure: () => void;
}

export const SponsorReportQuestionnaireSection: React.FC<
  SponsorReportQuestionnaireSectionProps
> = ({ questionnaire, onConfigure }) => (
  <div className="bg-white rounded-3xl border border-[#E8DDD7] p-6 sm:p-8 shadow-xs space-y-5">
    <div className="flex items-center justify-between border-b border-gray-100 pb-4">
      <div>
        <h3 className="font-serif font-bold text-xl text-[#2D1F23]">Engagement Questionnaire</h3>
        <p className="text-xs text-gray-500">
          Custom survey questions deployed for your brand activation (v
          {questionnaire?.version_number || 1}).
        </p>
      </div>

      <button
        type="button"
        onClick={onConfigure}
        className="px-3.5 py-1.5 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
      >
        <Sliders className="w-3.5 h-3.5 text-[#63474D]" />
        <span>Configure Questions</span>
      </button>
    </div>

    {questionnaire?.questions && questionnaire.questions.length > 0 ? (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {questionnaire.questions.map((q, idx) => (
          <div
            key={q.id || idx}
            className="p-4 rounded-2xl bg-[#FAF7F5] border border-[#E8DDD7] space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold text-stone-500">
                Question #{idx + 1} • {q.type.replace('_', ' ')}
              </span>
              {q.required && (
                <span className="text-[10px] font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded">
                  Required
                </span>
              )}
            </div>
            <p className="text-xs font-bold text-[#2D1F23]">{q.question}</p>
            {q.options && q.options.length > 0 && (
              <p className="text-[11px] text-gray-500">Choices: {q.options.join(', ')}</p>
            )}
          </div>
        ))}
      </div>
    ) : (
      <p className="text-xs text-gray-400 italic">No questions defined yet.</p>
    )}
  </div>
);

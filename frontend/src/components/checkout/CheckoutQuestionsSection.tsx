import React from 'react';
import type { RegistrationQuestion } from '../../types/event';

interface CheckoutQuestionsSectionProps {
  effectiveQuestions: RegistrationQuestion[];
  answers: Record<string, any>;
  onAnswerChange: (questionId: string, val: any) => void;
}

export const CheckoutQuestionsSection: React.FC<CheckoutQuestionsSectionProps> = ({
  effectiveQuestions,
  answers,
  onAnswerChange,
}) => {
  if (effectiveQuestions.length === 0) return null;

  return (
    <div className="space-y-6 pt-2 pb-6 border-b border-gray-300">
      <div>
        <h2 className="font-serif font-bold text-lg text-black">Registration Questions</h2>
        <p className="text-xs text-gray-600 mt-0.5">
          Please complete the questions required for this event registration.
        </p>
      </div>

      <div className="space-y-5">
        {effectiveQuestions.map((q, index) => {
          const qType = q.type || 'text';
          const qLower = q.questionText.toLowerCase();
          const isAffiliationQ =
            qLower.includes('organization') ||
            qLower.includes('institution') ||
            qLower.includes('affiliated');
          const isInterestsQ = qLower.includes('interest') || qLower.includes('expertise');

          return (
            <div key={q.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-semibold text-black">
                  {index + 1}. {q.questionText}{' '}
                  {q.isRequired && <span className="text-red-600">*</span>}
                </label>
                {isInterestsQ && (
                  <span className="text-[10px] text-gray-500">
                    e.g., AI, Product Design, FinTech
                  </span>
                )}
              </div>

              {qType === 'choice' && q.options && q.options.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {q.options.map((opt, i) => {
                    const isSelected = answers[q.id] === opt;
                    return (
                      <label
                        key={i}
                        className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                          isSelected
                            ? 'border-[#63474D] bg-[#63474D]/5 shadow-xs'
                            : 'border-gray-200 bg-white/60 hover:bg-white hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`question_${q.id}`}
                          value={opt}
                          checked={isSelected}
                          onChange={() => onAnswerChange(q.id, opt)}
                          className="w-4 h-4 text-[#63474D] focus:ring-[#63474D] cursor-pointer"
                        />
                        <span className="text-xs font-medium text-black">{opt}</span>
                      </label>
                    );
                  })}
                </div>
              ) : qType === 'multi_choice' && q.options && q.options.length > 0 ? (
                <div className="space-y-1">
                  <p className="text-[11px] text-gray-500">Select all that apply:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                    {q.options.map((opt, i) => {
                      const currentVal = answers[q.id] || '';
                      const currentList = Array.isArray(currentVal)
                        ? currentVal
                        : currentVal.split(', ').filter(Boolean);
                      const isChecked = currentList.includes(opt);
                      return (
                        <label
                          key={i}
                          className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                            isChecked
                              ? 'border-[#63474D] bg-[#63474D]/5 shadow-xs'
                              : 'border-gray-200 bg-white/60 hover:bg-white hover:border-gray-300'
                          }`}
                        >
                          <input
                            type="checkbox"
                            value={opt}
                            checked={isChecked}
                            onChange={(e) => {
                              const updated = e.target.checked
                                ? [...currentList, opt]
                                : currentList.filter((x: string) => x !== opt);
                              onAnswerChange(q.id, updated.join(', '));
                            }}
                            className="w-4 h-4 rounded text-[#63474D] focus:ring-[#63474D] cursor-pointer"
                          />
                          <span className="text-xs font-medium text-black">{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ) : isInterestsQ ? (
                <textarea
                  rows={2}
                  value={answers[q.id] || ''}
                  onChange={(e) => onAnswerChange(q.id, e.target.value)}
                  placeholder="List topics, technologies, or skills you specialize in or want to explore..."
                  className="w-full px-3.5 py-2.5 bg-white/70 border border-gray-300 rounded-xl text-xs text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#63474D] shadow-xs resize-none"
                />
              ) : (
                <div className="space-y-2">
                  <input
                    type="text"
                    required={q.isRequired}
                    value={answers[q.id] || ''}
                    onChange={(e) => onAnswerChange(q.id, e.target.value)}
                    placeholder={
                      isAffiliationQ
                        ? 'e.g., Addis Ababa University, Gebeya, Commercial Bank of Ethiopia...'
                        : 'Your answer'
                    }
                    className="w-full px-3.5 py-2.5 bg-white/70 border border-gray-300 rounded-xl text-xs text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#63474D] shadow-xs"
                  />
                  {isAffiliationQ && (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] text-gray-500 mr-1">Quick fill:</span>
                      {[
                        'Independent / Freelancer',
                        'Student (No affiliation)',
                        'Seeking Opportunities',
                      ].map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => onAnswerChange(q.id, tag)}
                          className={`text-[11px] px-2.5 py-1 rounded-lg border transition-colors ${
                            answers[q.id] === tag
                              ? 'border-[#63474D] bg-[#63474D] text-white font-medium'
                              : 'border-gray-200 bg-white/60 text-gray-700 hover:border-gray-300 hover:bg-white'
                          }`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

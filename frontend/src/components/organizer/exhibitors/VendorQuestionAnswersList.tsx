import React from 'react';
import { ExternalLink, FileText } from 'lucide-react';
import type { IEventVendor } from '../../../types/exhibitor';
import type { RegistrationQuestion } from '../../../types/event';

interface VendorQuestionAnswersListProps {
  vendor: IEventVendor;
  customQuestions: RegistrationQuestion[];
}

export const VendorQuestionAnswersList: React.FC<VendorQuestionAnswersListProps> = ({ vendor, customQuestions }) => {
  const submittedAnswers = vendor.questionAnswers || (vendor as any).custom_answers || (vendor as any).customAnswers || {};
  const answeredKeys = Object.keys(submittedAnswers);
  const allQuestionItems: Array<{ id: string; questionText: string; isRequired?: boolean; value: any }> = [];

  (customQuestions || []).forEach((q) => {
    const qId = String(q.id);
    allQuestionItems.push({
      id: qId,
      questionText: q.questionText,
      isRequired: q.isRequired ?? (q as any).required,
      value: submittedAnswers[qId] ?? submittedAnswers[q.questionText],
    });
  });

  answeredKeys.forEach((key) => {
    if (!allQuestionItems.some((item) => item.id === key || item.questionText === key)) {
      allQuestionItems.push({
        id: key,
        questionText: key.replace(/^sheeba_/, '').replace(/_/g, ' '),
        value: submittedAnswers[key],
      });
    }
  });

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5 text-[#63474D]" />
          <span>Submitted Application Questions &amp; Answers</span>
        </label>
        {customQuestions.length > 0 && <span className="text-[10px] text-gray-400 font-medium">{customQuestions.length} question(s) configured</span>}
      </div>

      {allQuestionItems.length === 0 ? (
        <div className="p-3 bg-[#FAF7F5] rounded-2xl border border-[#E8DDD7] text-xs text-gray-400 italic">
          No custom questions were required or submitted for this application.
        </div>
      ) : (
        <div className="space-y-2.5">
          {allQuestionItems.map((item, idx) => {
            const val = item.value;
            const hasVal = val !== undefined && val !== null && String(val).trim() !== '';
            const isUrl = typeof val === 'string' && (val.startsWith('http://') || val.startsWith('https://'));
            const isImg = isUrl && (/\.(jpeg|jpg|png|webp|gif)/i.test(val) || val.includes('/image/upload/'));

            return (
              <div key={item.id || idx} className="p-3.5 bg-[#FAF7F5] rounded-2xl border border-[#E8DDD7] text-xs space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#2D1F23] block text-xs capitalize">{item.questionText}</span>
                  {item.isRequired && <span className="text-[9px] uppercase font-bold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.2 rounded-md">Required</span>}
                </div>

                {!hasVal ? (
                  <p className="text-gray-400 italic text-[11px]">Not provided</p>
                ) : isImg ? (
                  <div className="pt-1 space-y-1.5">
                    <a href={val} target="_blank" rel="noreferrer" className="inline-block relative group rounded-xl overflow-hidden border border-gray-200">
                      <img src={val} alt={item.questionText} className="max-h-36 max-w-full rounded-xl object-contain bg-white" />
                      <span className="absolute inset-0 bg-black/40 text-white text-[10px] font-bold flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ExternalLink className="w-3 h-3" /> View Full Image
                      </span>
                    </a>
                  </div>
                ) : isUrl ? (
                  <div className="pt-1">
                    <a href={val} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#63474D] font-bold hover:bg-[#FAF7F5] shadow-2xs">
                      <ExternalLink className="w-3.5 h-3.5 text-[#63474D]" /><span>View Uploaded Document / Link</span>
                    </a>
                  </div>
                ) : Array.isArray(val) ? (
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {val.length > 0 ? val.map((tag, tIdx) => (
                      <span key={tIdx} className="px-2 py-0.5 bg-white border border-[#E8DDD7] rounded-lg text-[11px] font-semibold text-[#2D1F23]">{String(tag)}</span>
                    )) : <span className="text-gray-400 italic">None selected</span>}
                  </div>
                ) : typeof val === 'boolean' ? (
                  <span className={`inline-block px-2 py-0.5 rounded-lg text-[10px] font-bold ${val ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-700'}`}>{val ? 'Yes' : 'No'}</span>
                ) : (
                  <p className="text-gray-800 bg-white p-2.5 rounded-xl border border-gray-100 leading-relaxed whitespace-pre-wrap">{String(val)}</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

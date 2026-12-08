import React from 'react';
import { CheckCircle2, FileCheck, Upload } from 'lucide-react';
import type { RegistrationQuestion } from '../../../types/event';

interface ManualQuestionInputListProps {
  customQuestions: RegistrationQuestion[];
  answers: Record<string, any>;
  isUploadingFile: Record<string, boolean>;
  onAnswerChange: (qId: string, val: any) => void;
  onFileUpload: (qId: string, file: File) => void;
}

export const ManualQuestionInputList: React.FC<ManualQuestionInputListProps> = ({
  customQuestions, answers, isUploadingFile, onAnswerChange, onFileUpload,
}) => {
  if (!customQuestions.length) return null;

  return (
    <div className="space-y-4 pt-3 border-t border-gray-100">
      <h4 className="text-xs font-bold text-[#63474D] uppercase tracking-wider flex items-center gap-1.5">
        <FileCheck className="w-3.5 h-3.5" />
        2. Event Registration Questions ({customQuestions.length})
      </h4>

      <div className="space-y-4">
        {customQuestions.map((q, idx) => {
          const qType = (q.type || 'text').toLowerCase();
          const qValue = answers[q.id];

          return (
            <div key={q.id} className="space-y-1.5 p-3.5 rounded-2xl bg-[#FAF7F5]/80 border border-[#E8DDD7]">
              <label className="block text-xs font-semibold text-[#2D1F23]">
                {idx + 1}. {q.questionText} {q.isRequired && <span className="text-red-500">*</span>}
              </label>

              {(qType === 'select' || qType === 'dropdown') && q.options?.length ? (
                <select value={qValue || ''} required={q.isRequired} onChange={(e) => onAnswerChange(q.id, e.target.value)} className="w-full px-3 py-2 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]">
                  <option value="">Select an option...</option>
                  {q.options.map((opt, i) => <option key={i} value={opt}>{opt}</option>)}
                </select>
              ) : (qType === 'choice' || qType === 'radio') && q.options?.length ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {q.options.map((opt, i) => {
                    const isSelected = qValue === opt;
                    return (
                      <label key={i} className={`flex items-center gap-2.5 p-2.5 rounded-xl border cursor-pointer transition-all ${isSelected ? 'border-[#63474D] bg-[#63474D]/10 font-semibold' : 'border-gray-200 bg-white hover:border-gray-300'}`}>
                        <input type="radio" name={`question_${q.id}`} value={opt} checked={isSelected} onChange={() => onAnswerChange(q.id, opt)} className="w-3.5 h-3.5 text-[#63474D] focus:ring-[#63474D]" />
                        <span className="text-xs text-[#2D1F23]">{opt}</span>
                      </label>
                    );
                  })}
                </div>
              ) : (qType === 'multi_choice' || qType === 'checkbox') && q.options?.length ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {q.options.map((opt, i) => {
                    const currentList: string[] = Array.isArray(qValue) ? qValue : typeof qValue === 'string' && qValue ? qValue.split(', ') : [];
                    const isChecked = currentList.includes(opt);
                    return (
                      <label key={i} className={`flex items-center gap-2.5 p-2.5 rounded-xl border cursor-pointer transition-all ${isChecked ? 'border-[#63474D] bg-[#63474D]/10 font-semibold' : 'border-gray-200 bg-white hover:border-gray-300'}`}>
                        <input
                          type="checkbox" value={opt} checked={isChecked}
                          onChange={(e) => onAnswerChange(q.id, e.target.checked ? [...currentList, opt] : currentList.filter((item) => item !== opt))}
                          className="w-3.5 h-3.5 rounded text-[#63474D] focus:ring-[#63474D]"
                        />
                        <span className="text-xs text-[#2D1F23]">{opt}</span>
                      </label>
                    );
                  })}
                </div>
              ) : qType === 'file' || qType === 'upload' ? (
                <div className="space-y-2">
                  <label className="flex items-center justify-center gap-2 px-4 py-3 border border-dashed border-[#63474D]/40 bg-white rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                    <Upload className="w-4 h-4 text-[#63474D]" />
                    <span className="text-xs font-semibold text-[#63474D]">{isUploadingFile[q.id] ? 'Uploading file...' : qValue ? 'Change uploaded file' : 'Upload document or image'}</span>
                    <input type="file" accept="image/*,application/pdf" disabled={isUploadingFile[q.id]} onChange={(e) => { const f = e.target.files?.[0]; if (f) onFileUpload(q.id, f); }} className="hidden" />
                  </label>
                  {qValue && (
                    <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /><span className="truncate">Uploaded: {qValue}</span>
                    </div>
                  )}
                </div>
              ) : (
                <input
                  type={qType === 'date' ? 'date' : qType === 'email' ? 'email' : 'text'}
                  required={q.isRequired}
                  placeholder={qType === 'email' ? 'name@domain.com' : 'Attendee answer'}
                  value={qValue || ''}
                  onChange={(e) => onAnswerChange(q.id, e.target.value)}
                  className="w-full px-3.5 py-2 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

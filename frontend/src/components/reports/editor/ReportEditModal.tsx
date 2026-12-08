import React from 'react';
import { Edit3, RotateCcw, Save, X } from 'lucide-react';
import { Button } from '../../ui/Button';
import type { ReportEditTab } from '../sections/reportSectionTypes';
import type { ReportEditFormState } from './useReportPage';
import { ReportEditTabBody } from './ReportEditTabBody';

interface ReportEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  editTab: ReportEditTab;
  setEditTab: (tab: ReportEditTab) => void;
  editForm: ReportEditFormState;
  setEditForm: React.Dispatch<React.SetStateAction<ReportEditFormState>>;
  isResettingReport: boolean;
  isSavingReport: boolean;
  saveFeedback: string | null;
  onResetToAi: () => void;
  onSaveReport: () => void;
}

const EDIT_TABS: { id: ReportEditTab; label: string }[] = [
  { id: 'summary', label: '01. Executive Summary' },
  { id: 'background', label: '02. Context & Objectives' },
  { id: 'delivery', label: '03 & 04. Delivery & Audience' },
  { id: 'orgs', label: '05. Organizations' },
  { id: 'interests', label: '06 & 07. Interests & Goals' },
  { id: 'engagement', label: '08. Engagement' },
  { id: 'findings', label: '11 & 12. Findings & Recs' },
  { id: 'conclusion', label: '13 & 14. Partners & Verdict' },
  { id: 'notes', label: 'Organizer Session Notes' },
];

export const ReportEditModal: React.FC<ReportEditModalProps> = ({
  isOpen, onClose, editTab, setEditTab, editForm, setEditForm,
  isResettingReport, isSavingReport, saveFeedback, onResetToAi, onSaveReport,
}) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm print:hidden">
      <div className="bg-white rounded-3xl border border-[#E8DDD7] shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-[#FAF7F5] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#63474D]/10 text-[#63474D] flex items-center justify-center font-bold"><Edit3 className="w-5 h-5" /></div>
            <div>
              <h3 className="font-serif font-bold text-xl text-[#2D1F23]">Edit Report Content &amp; Narrative</h3>
              <p className="text-xs text-gray-500">Edit written narratives and organizer proceedings without altering verified telemetry.</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"><X className="w-4 h-4" /></button>
        </div>

        <div className="px-6 pt-3 border-b border-gray-100 bg-white flex items-center gap-1 shrink-0 overflow-x-auto scrollbar-none">
          {EDIT_TABS.map((tab) => (
            <button key={tab.id} type="button" onClick={() => setEditTab(tab.id)} className={`px-3.5 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${editTab === tab.id ? 'border-[#63474D] text-[#63474D]' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6 overflow-y-auto space-y-5 flex-1 text-[#2D1F23]">
          <ReportEditTabBody editTab={editTab} editForm={editForm} setEditForm={setEditForm} />
        </div>

        <div className="p-4 sm:p-6 border-t border-gray-100 bg-[#FAF7F5] flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <Button type="button" variant="ghost" size="sm" onClick={onResetToAi} disabled={isResettingReport || isSavingReport} icon={<RotateCcw className="w-3.5 h-3.5 text-gray-500" />} className="text-xs text-gray-600 hover:text-gray-900">
              {isResettingReport ? 'Resetting...' : 'Revert to Fresh Draft'}
            </Button>
            {saveFeedback && <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">{saveFeedback}</span>}
          </div>
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSavingReport}>Cancel</Button>
            <Button type="button" variant="primary" size="sm" onClick={onSaveReport} disabled={isSavingReport || isResettingReport} icon={<Save className="w-4 h-4" />}>
              {isSavingReport ? 'Saving Changes...' : 'Save & Apply Changes'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

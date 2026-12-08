import React from 'react';
import { CheckCircle2, Edit3, Plus, Save, X } from 'lucide-react';
import type { IReportSectionItem } from '../../../types/attendance';
import { Button } from '../../ui/Button';

interface ReportCustomSectionModalsProps {
  isAddOpen: boolean;
  onCloseAdd: () => void;
  addPosition: { index: number; placement: 'above' | 'below' } | null;
  sections: IReportSectionItem[];
  newSectionForm: { title: string; content: string };
  setNewSectionForm: React.Dispatch<React.SetStateAction<{ title: string; content: string }>>;
  onSaveNew: () => void;
  isEditCustomOpen: boolean;
  onCloseEditCustom: () => void;
  editingCustomSection: IReportSectionItem | null;
  setEditingCustomSection: React.Dispatch<React.SetStateAction<IReportSectionItem | null>>;
  onSaveEditedCustom: () => void;
  isSavingSections: boolean;
  sectionNotification: string | null;
}

export const ReportCustomSectionModals: React.FC<ReportCustomSectionModalsProps> = ({
  isAddOpen, onCloseAdd, addPosition, sections, newSectionForm, setNewSectionForm, onSaveNew,
  isEditCustomOpen, onCloseEditCustom, editingCustomSection, setEditingCustomSection, onSaveEditedCustom,
  isSavingSections, sectionNotification,
}) => (
  <>
    {isAddOpen && addPosition && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm print:hidden">
        <div className="bg-white rounded-3xl border border-[#E8DDD7] shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-[#FAF7F5] shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#FFA686]/20 border border-[#FFA686]/40 flex items-center justify-center text-[#63474D]"><Plus className="w-5 h-5" /></div>
              <div>
                <h2 className="font-serif text-lg font-bold text-[#2D1F23]">Add Section {addPosition.placement === 'above' ? 'Above' : 'Below'}</h2>
                <p className="text-xs text-gray-500">
                  Inserting {addPosition.placement === 'above' ? 'above' : 'below'} Section {addPosition.index + 1}: {sections[addPosition.index]?.title}
                </p>
              </div>
            </div>
            <button type="button" onClick={onCloseAdd} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"><X className="w-4 h-4" /></button>
          </div>
          <div className="p-6 overflow-y-auto space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1.5 uppercase tracking-wider">Section Title <span className="text-red-500">*</span></label>
              <input type="text" value={newSectionForm.title} onChange={(e) => setNewSectionForm((p) => ({ ...p, title: e.target.value }))} placeholder="e.g. Executive Remarks & Keynotes" className="w-full px-4 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:border-[#AA767C] bg-white" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1.5 uppercase tracking-wider">Section Content</label>
              <textarea rows={7} value={newSectionForm.content} onChange={(e) => setNewSectionForm((p) => ({ ...p, content: e.target.value }))} placeholder="Write section narrative, notes, or takeaways." className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 focus:outline-none focus:border-[#AA767C] bg-white leading-relaxed font-sans" />
            </div>
          </div>
          <div className="p-6 border-t border-gray-100 flex items-center justify-end gap-3 bg-[#FAF7F5] shrink-0">
            <Button variant="outline" size="sm" onClick={onCloseAdd} disabled={isSavingSections}>Cancel</Button>
            <Button variant="primary" size="sm" onClick={onSaveNew} disabled={isSavingSections || !newSectionForm.title.trim()} icon={<Save className="w-4 h-4" />}>{isSavingSections ? 'Saving...' : 'Add & Save Section'}</Button>
          </div>
        </div>
      </div>
    )}

    {isEditCustomOpen && editingCustomSection && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm print:hidden">
        <div className="bg-white rounded-3xl border border-[#E8DDD7] shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-[#FAF7F5] shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#FFA686]/20 border border-[#FFA686]/40 flex items-center justify-center text-[#63474D]"><Edit3 className="w-5 h-5" /></div>
              <div>
                <h2 className="font-serif text-lg font-bold text-[#2D1F23]">Edit Custom Section</h2>
                <p className="text-xs text-gray-500">Update section title and markdown content</p>
              </div>
            </div>
            <button type="button" onClick={onCloseEditCustom} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"><X className="w-4 h-4" /></button>
          </div>
          <div className="p-6 overflow-y-auto space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1.5 uppercase tracking-wider">Section Title <span className="text-red-500">*</span></label>
              <input type="text" value={editingCustomSection.title} onChange={(e) => setEditingCustomSection((p) => (p ? { ...p, title: e.target.value } : null))} className="w-full px-4 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:border-[#AA767C] bg-white" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1.5 uppercase tracking-wider">Section Content</label>
              <textarea rows={8} value={editingCustomSection.content || ''} onChange={(e) => setEditingCustomSection((p) => (p ? { ...p, content: e.target.value } : null))} className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 focus:outline-none focus:border-[#AA767C] bg-white leading-relaxed font-sans" />
            </div>
          </div>
          <div className="p-6 border-t border-gray-100 flex items-center justify-end gap-3 bg-[#FAF7F5] shrink-0">
            <Button variant="outline" size="sm" onClick={onCloseEditCustom} disabled={isSavingSections}>Cancel</Button>
            <Button variant="primary" size="sm" onClick={onSaveEditedCustom} disabled={isSavingSections || !editingCustomSection.title.trim()} icon={<Save className="w-4 h-4" />}>{isSavingSections ? 'Saving...' : 'Save Changes'}</Button>
          </div>
        </div>
      </div>
    )}

    {sectionNotification && (
      <div className="fixed bottom-6 right-6 z-50 bg-[#2D1F23] text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-semibold border border-[#E8DDD7]/20">
        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /><span>{sectionNotification}</span>
      </div>
    )}
  </>
);

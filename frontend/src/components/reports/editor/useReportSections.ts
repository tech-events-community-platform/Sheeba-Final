import { useEffect, useState } from 'react';
import { api } from '../../../services/api';
import type { IReportSectionItem, SponsorReportData } from '../../../types/attendance';
import { DEFAULT_STANDARD_SECTIONS, normalizeStandardSectionTitles } from '../sections/reportMarkdownUtils';

export function useReportSections(
  selectedEventId: string,
  report: SponsorReportData | null,
  setReport: React.Dispatch<React.SetStateAction<SponsorReportData | null>>,
) {
  const [sections, setSections] = useState<IReportSectionItem[]>(DEFAULT_STANDARD_SECTIONS);
  const [isAddSectionModalOpen, setIsAddSectionModalOpen] = useState(false);
  const [addSectionPosition, setAddSectionPosition] = useState<{ index: number; placement: 'above' | 'below' } | null>(null);
  const [newSectionForm, setNewSectionForm] = useState({ title: '', content: '' });
  const [isEditCustomModalOpen, setIsEditCustomModalOpen] = useState(false);
  const [editingCustomSection, setEditingCustomSection] = useState<IReportSectionItem | null>(null);
  const [isSavingSections, setIsSavingSections] = useState(false);
  const [sectionNotification, setSectionNotification] = useState<string | null>(null);

  useEffect(() => {
    if (report) {
      setSections(
        report.customSections?.length
          ? normalizeStandardSectionTitles(report.customSections)
          : DEFAULT_STANDARD_SECTIONS,
      );
    }
  }, [report]);

  const persistSections = async (updatedSections: IReportSectionItem[]) => {
    if (!selectedEventId) return;
    setIsSavingSections(true);
    try {
      const updated = await api.reports.updateEventReport(selectedEventId, { customSections: updatedSections });
      if (updated) setReport(updated);
      setSectionNotification('Report sections updated and saved permanently!');
      setTimeout(() => setSectionNotification(null), 3000);
    } catch (err: any) {
      console.error('Failed to save sections:', err);
      alert(err.message || 'Failed to save sections permanently.');
    } finally { setIsSavingSections(false); }
  };

  const handleOpenAddModal = (index: number, placement: 'above' | 'below') => {
    setAddSectionPosition({ index, placement });
    setNewSectionForm({ title: '', content: '' });
    setIsAddSectionModalOpen(true);
  };

  const handleSaveNewSection = async () => {
    if (!addSectionPosition || !newSectionForm.title.trim()) return;
    const newSec: IReportSectionItem = {
      id: `sec-custom-${Date.now()}`, key: `sec-custom-${Date.now()}`,
      title: newSectionForm.title.trim(), content: newSectionForm.content.trim(), type: 'custom',
    };
    const insertIdx = addSectionPosition.placement === 'above' ? addSectionPosition.index : addSectionPosition.index + 1;
    const updatedSections = [...sections];
    updatedSections.splice(insertIdx, 0, newSec);
    setSections(updatedSections);
    setIsAddSectionModalOpen(false);
    await persistSections(updatedSections);
  };

  const handleDeleteSection = async (sectionId: string, sectionTitle: string) => {
    if (!window.confirm(`Are you sure you want to delete section "${sectionTitle}"? This will remove it from the report.`)) return;
    const updatedSections = sections.filter((s) => s.id !== sectionId);
    setSections(updatedSections);
    await persistSections(updatedSections);
  };

  const handleOpenEditCustomModal = (section: IReportSectionItem) => {
    setEditingCustomSection({ ...section });
    setIsEditCustomModalOpen(true);
  };

  const handleSaveEditedCustomSection = async () => {
    if (!editingCustomSection || !editingCustomSection.title.trim()) return;
    const updatedSections = sections.map((s) => (s.id === editingCustomSection.id ? { ...editingCustomSection } : s));
    setSections(updatedSections);
    setIsEditCustomModalOpen(false);
    await persistSections(updatedSections);
  };

  const handleRestoreSections = async () => {
    if (!window.confirm('Restore all standard report sections to their default order?')) return;
    setSections(DEFAULT_STANDARD_SECTIONS);
    await persistSections(DEFAULT_STANDARD_SECTIONS);
  };

  return {
    sections, setSections, isAddSectionModalOpen, setIsAddSectionModalOpen,
    addSectionPosition, newSectionForm, setNewSectionForm,
    isEditCustomModalOpen, setIsEditCustomModalOpen, editingCustomSection, setEditingCustomSection,
    isSavingSections, sectionNotification,
    handleOpenAddModal, handleSaveNewSection, handleDeleteSection,
    handleOpenEditCustomModal, handleSaveEditedCustomSection, handleRestoreSections,
  };
}

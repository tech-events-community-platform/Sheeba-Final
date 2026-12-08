import React, { useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowDown, ArrowUp, BarChart3, Edit3, PlusCircle, Trash2 } from 'lucide-react';
import type { IReportSectionItem } from '../../types/attendance';
import { Button } from '../../components/ui/Button';
import { UniversalReportSectionRenderer } from '../../components/reports/UniversalReportSections';
import { DEFAULT_STANDARD_SECTIONS, getTabForSection, renderFormattedNotes } from '../../components/reports/sections/reportMarkdownUtils';
import { useReportPage } from '../../components/reports/editor/useReportPage';
import { ReportBannerAndMasthead, ReportControlsHeader } from '../../components/reports/editor/ReportControlsHeader';
import { ReportCustomSectionModals } from '../../components/reports/editor/ReportCustomSectionModals';
import { ReportEditModal } from '../../components/reports/editor/ReportEditModal';

export { DEFAULT_STANDARD_SECTIONS };

export const ReportPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const r = useReportPage(id);
  const reportContainerRef = useRef<HTMLDivElement>(null);

  const editButton = (label: string, title: string, onClick: () => void) => (
    <button type="button" onClick={onClick} className="print:hidden text-xs text-[#63474D] hover:text-[#2D1F23] flex items-center gap-1 font-semibold px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer" title={title}>
      <Edit3 className="w-3.5 h-3.5" />{label}
    </button>
  );

  const renderSectionHeaderActions = (section: IReportSectionItem, index: number, customButtons?: React.ReactNode) => (
    <div className="flex items-center gap-1.5 print:hidden">
      <button type="button" onClick={() => r.handleOpenAddModal(index, 'above')} className="p-1.5 text-gray-500 hover:text-[#2D1F23] hover:bg-gray-100 rounded-lg transition-colors cursor-pointer flex items-center justify-center border border-gray-200/60" title="Add Section Above" aria-label="Add Section Above"><ArrowUp className="w-3.5 h-3.5" /></button>
      <button type="button" onClick={() => r.handleOpenAddModal(index, 'below')} className="p-1.5 text-gray-500 hover:text-[#2D1F23] hover:bg-gray-100 rounded-lg transition-colors cursor-pointer flex items-center justify-center border border-gray-200/60" title="Add Section Below" aria-label="Add Section Below"><ArrowDown className="w-3.5 h-3.5" /></button>
      {customButtons || (
        <button type="button" onClick={() => (section.type === 'custom' ? r.handleOpenEditCustomModal(section) : r.handleOpenEditModal(getTabForSection(section.id)))} className="p-1.5 text-gray-500 hover:text-[#2D1F23] hover:bg-gray-100 rounded-lg transition-colors cursor-pointer flex items-center justify-center border border-gray-200/60" title={`Edit ${section.title}`} aria-label={`Edit ${section.title}`}>
          <Edit3 className="w-3.5 h-3.5" />
        </button>
      )}
      <button type="button" onClick={() => r.handleDeleteSection(section.id, section.title)} className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer flex items-center justify-center border border-red-100" title="Delete Section" aria-label="Delete Section"><Trash2 className="w-3.5 h-3.5" /></button>
    </div>
  );

  return (
    <div className="sheeba-report-page w-full max-w-5xl mx-auto space-y-5 pb-32 font-sans text-[#2D1F23] print:max-w-none print:w-full print:m-0 print:p-0 print:pb-0 print:space-y-2">
      <ReportControlsHeader
        loading={r.loading} events={r.events} selectedEventId={r.selectedEventId} onSelectEvent={r.handleSelectEvent}
        report={r.report} sectionsCount={r.sections.length} onRestoreSections={r.handleRestoreSections}
        onOpenEditModal={() => r.handleOpenEditModal('summary')} onExportCsv={r.handleExportCSV} onPrintPdf={r.handlePrintPDF}
      />

      {r.loading || r.reportLoading ? (
        <div className="space-y-6 pt-4">
          <div className="h-1 w-full bg-[#63474D]/20 overflow-hidden rounded-full print:hidden"><div className="h-full bg-[#63474D] animate-pulse w-1/2 rounded-full" /></div>
          <div className="bg-white rounded-3xl p-10 border border-[#E8DDD7] shadow-xs space-y-4 animate-pulse"><div className="h-6 w-48 bg-gray-200 rounded-lg" /><div className="h-4 w-96 bg-gray-100 rounded-lg" /></div>
        </div>
      ) : r.events.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 border border-[#E8DDD7] text-center space-y-5 shadow-xs max-w-xl mx-auto my-12">
          <div className="w-16 h-16 rounded-2xl bg-[#63474D]/10 text-[#63474D] flex items-center justify-center mx-auto"><BarChart3 className="w-8 h-8 text-[#63474D]" /></div>
          <div className="space-y-2">
            <h2 className="font-serif font-bold text-xl text-[#2D1F23]">No Event Reports Available</h2>
            <p className="text-sm text-[#756366] max-w-md mx-auto leading-relaxed">Reports and institutional analytics are generated for events you organize and host. Once you publish an event and record check-ins, your impact assessment will appear here.</p>
          </div>
          <div className="pt-2"><Link to="/organizer/events/create"><Button variant="primary" icon={<PlusCircle className="w-4 h-4" />}>Create Your First Event</Button></Link></div>
        </div>
      ) : !r.report ? (
        <div className="bg-white rounded-3xl p-10 border border-[#E8DDD7] text-center space-y-4 shadow-xs max-w-md mx-auto my-12">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto"><AlertCircle className="w-6 h-6" /></div>
          <h3 className="font-serif font-bold text-lg text-[#2D1F23]">Report Data Unavailable</h3>
          <p className="text-xs text-[#756366]">Could not retrieve performance metrics for this event. Ensure the event exists and you have access permissions.</p>
        </div>
      ) : (
        <div ref={reportContainerRef} className="space-y-5 print:space-y-2 text-[#2D1F23]">
          <ReportBannerAndMasthead
            report={r.report} sections={r.sections} activeSection={r.activeSection} onScrollToSection={r.scrollToSection}
            isResettingReport={r.isResettingReport} isSavingReport={r.isSavingReport} onRefreshStale={r.handleRefreshStaleNarrative}
          />
          {r.sections.map((section, index) => (
            <UniversalReportSectionRenderer
              key={section.id} section={section} index={index} report={r.report!} selectedEventId={r.selectedEventId}
              renderActions={renderSectionHeaderActions} openEditModal={r.handleOpenEditModal}
              openEditCustomModal={r.handleOpenEditCustomModal} renderFormattedNotes={renderFormattedNotes}
              onExportCsv={r.handleExportCSV} editButton={editButton}
            />
          ))}
        </div>
      )}

      <ReportCustomSectionModals
        isAddOpen={r.isAddSectionModalOpen} onCloseAdd={() => r.setIsAddSectionModalOpen(false)} addPosition={r.addSectionPosition}
        sections={r.sections} newSectionForm={r.newSectionForm} setNewSectionForm={r.setNewSectionForm} onSaveNew={r.handleSaveNewSection}
        isEditCustomOpen={r.isEditCustomModalOpen} onCloseEditCustom={() => r.setIsEditCustomModalOpen(false)} editingCustomSection={r.editingCustomSection}
        setEditingCustomSection={r.setEditingCustomSection} onSaveEditedCustom={r.handleSaveEditedCustomSection}
        isSavingSections={r.isSavingSections} sectionNotification={r.sectionNotification}
      />

      <ReportEditModal
        isOpen={r.isEditModalOpen} onClose={() => r.setIsEditModalOpen(false)} editTab={r.editTab} setEditTab={r.setEditTab}
        editForm={r.editForm} setEditForm={r.setEditForm} isResettingReport={r.isResettingReport}
        isSavingReport={r.isSavingReport} saveFeedback={r.saveFeedback} onResetToAi={r.handleResetToAi} onSaveReport={r.handleSaveReport}
      />
    </div>
  );
};

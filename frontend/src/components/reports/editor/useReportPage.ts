import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import type { Event } from '../../../types/event';
import type { SponsorReportData } from '../../../types/attendance';
import { reportNarrativeUpdateFormSchema, validateForm } from '../../../schemas';
import { DEFAULT_STANDARD_SECTIONS } from '../sections/reportMarkdownUtils';
import type { ReportEditTab } from '../sections/reportSectionTypes';
import { useReportSections } from './useReportSections';

const emptyEditForm = (r?: SponsorReportData | null) => ({
  executiveSummary: r?.aiNarrative?.executiveSummary || '',
  eventBackground: r?.aiNarrative?.eventBackground || '',
  objectives: r?.aiNarrative?.objectives || '',
  deliveryNarrative: r?.aiNarrative?.deliveryNarrative || '',
  audienceOverview: r?.aiNarrative?.audienceOverview || '',
  organizationsNarrative: r?.aiNarrative?.organizationsNarrative || '',
  interestsNarrative: r?.aiNarrative?.interestsNarrative || '',
  motivationNarrative: r?.aiNarrative?.motivationNarrative || '',
  engagementNarrative: r?.aiNarrative?.engagementNarrative || '',
  partnerImpactSummary: r?.aiNarrative?.partnerImpactSummary || '',
  strategicConclusion: r?.aiNarrative?.strategicConclusion || '',
  customNotes: r?.customNotes || '',
  communityFindings: r?.aiNarrative?.communityFindings || '',
  futureProgramming: r?.aiNarrative?.structuredRecommendations?.futureProgramming || '',
  mentorship: r?.aiNarrative?.structuredRecommendations?.mentorship || '',
  communityDevelopment: r?.aiNarrative?.structuredRecommendations?.communityDevelopment || '',
});

export type ReportEditFormState = ReturnType<typeof emptyEditForm>;

export function useReportPage(id?: string) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>(id || '');
  const [report, setReport] = useState<SponsorReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [reportLoading, setReportLoading] = useState(false);
  const [activeSection, setActiveSection] = useState('sec-exec-summary');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editTab, setEditTab] = useState<ReportEditTab>('summary');
  const [editForm, setEditForm] = useState<ReportEditFormState>(() => emptyEditForm());
  const [isSavingReport, setIsSavingReport] = useState(false);
  const [isResettingReport, setIsResettingReport] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const sec = useReportSections(selectedEventId, report, setReport);

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const isAdmin = user?.role === 'ADMIN';
        const fetched = await api.events.getAll(isAdmin ? undefined : user?.id);
        const available = isAdmin ? fetched : (user?.id ? fetched.filter((e) => e.organizerId === user.id) : []);
        if (!available.length) { setEvents([]); setSelectedEventId(''); setReport(null); return; }

        const sorted = [...available].sort((a, b) => {
          const sA = api.getEventTimeStatus(a), sB = api.getEventTimeStatus(b);
          const rank = { ongoing: 1, upcoming: 2, past: 3 };
          if (rank[sA] !== rank[sB]) return rank[sA] - rank[sB];
          return sA === 'upcoming' ? new Date(a.date).getTime() - new Date(b.date).getTime() : new Date(b.date).getTime() - new Date(a.date).getTime();
        });
        setEvents(sorted);

        const nextId = (id && sorted.some((e) => e.id === id)) ? id : (selectedEventId && sorted.some((e) => e.id === selectedEventId)) ? selectedEventId : sorted[0].id;
        setSelectedEventId(nextId);
        if (id && id !== nextId) navigate(nextId ? `/organizer/reports/${nextId}` : '/organizer/reports', { replace: true });
      } catch (err) {
        console.error('Failed to load events for reports:', err);
        setEvents([]); setSelectedEventId(''); setReport(null);
      } finally { setLoading(false); }
    };
    fetchEvents();
  }, [id, user?.id, user?.role, navigate]);

  useEffect(() => {
    if (id && id !== selectedEventId && events.length > 0 && (events.some((e) => e.id === id) || user?.role === 'ADMIN')) setSelectedEventId(id);
  }, [id, events, user?.role, selectedEventId]);

  useEffect(() => {
    const fetchReport = async () => {
      if (!selectedEventId || (events.length > 0 && !events.some((e) => e.id === selectedEventId) && user?.role !== 'ADMIN')) {
        setReport(null); setReportLoading(false); return;
      }
      setReportLoading(true);
      try {
        const data = await api.reports.getEventReport(selectedEventId);
        setReport(data?.eventTitle ? data : null);
      } catch (err) { console.warn('Backend report fetch error:', err); setReport(null); }
      finally { setReportLoading(false); }
    };
    if (events.length > 0 && selectedEventId) fetchReport();
    else if (!loading && !events.length) { setReport(null); setReportLoading(false); }
  }, [selectedEventId, events, loading, user?.role]);

  const handleOpenEditModal = (targetTab: ReportEditTab = 'summary') => {
    if (!report) return;
    setEditForm(emptyEditForm(report));
    setEditTab(targetTab);
    setSaveFeedback(null);
    setIsEditModalOpen(true);
  };

  const handleSaveReport = async () => {
    if (!selectedEventId || !report) return;
    const validation = validateForm(reportNarrativeUpdateFormSchema, editForm);
    if (!validation.success) { alert(Object.values(validation.errors)[0] || 'Please provide valid report values.'); return; }
    setIsSavingReport(true); setSaveFeedback(null);
    try {
      const updated = await api.reports.updateEventReport(selectedEventId, {
        aiNarrative: {
          executiveSummary: editForm.executiveSummary, eventBackground: editForm.eventBackground, objectives: editForm.objectives,
          deliveryNarrative: editForm.deliveryNarrative, audienceOverview: editForm.audienceOverview, organizationsNarrative: editForm.organizationsNarrative,
          interestsNarrative: editForm.interestsNarrative, motivationNarrative: editForm.motivationNarrative, engagementNarrative: editForm.engagementNarrative,
          partnerImpactSummary: editForm.partnerImpactSummary, strategicConclusion: editForm.strategicConclusion, communityFindings: editForm.communityFindings,
          structuredRecommendations: { futureProgramming: editForm.futureProgramming, mentorship: editForm.mentorship, communityDevelopment: editForm.communityDevelopment },
        },
        customNotes: editForm.customNotes, customSections: sec.sections,
      });
      setReport(updated);
      setSaveFeedback('Report saved successfully!');
      setTimeout(() => { setIsEditModalOpen(false); setSaveFeedback(null); }, 1000);
    } catch (err: any) { alert(err.message || 'Failed to save report updates.'); }
    finally { setIsSavingReport(false); }
  };

  const handleResetToAi = async () => {
    if (!selectedEventId || !window.confirm('Are you sure you want to revert manual edits? This will restore a fresh AI narrative draft from verified metrics.')) return;
    setIsResettingReport(true);
    try {
      const freshReport = await api.reports.resetEventReport(selectedEventId);
      setReport(freshReport); sec.setSections(DEFAULT_STANDARD_SECTIONS);
      setEditForm({ ...emptyEditForm(freshReport), customNotes: '' });
      setSaveFeedback('Reverted to fresh draft!');
      setTimeout(() => { setIsEditModalOpen(false); setSaveFeedback(null); }, 1000);
    } catch (err: any) { alert(err.message || 'Failed to reset report.'); }
    finally { setIsResettingReport(false); }
  };

  const handleRefreshStaleNarrative = async () => {
    if (!selectedEventId) return;
    if (report?.isCustomized && !window.confirm('Your saved report includes manual organizer edits, and the underlying event metrics have changed. Refreshing will regenerate the narrative from the latest verified metrics and clear those manual narrative edits. Continue?')) return;
    setIsResettingReport(true);
    try {
      setReport(await api.reports.resetEventReport(selectedEventId));
      sec.setSections(DEFAULT_STANDARD_SECTIONS);
    } catch (err: any) { alert(err.message || 'Failed to regenerate report narrative.'); }
    finally { setIsResettingReport(false); }
  };

  return {
    events, selectedEventId, handleSelectEvent: (evId: string) => { setSelectedEventId(evId); navigate(`/organizer/reports/${evId}`); },
    report, loading, reportLoading, activeSection,
    scrollToSection: (sectionId: string) => { setActiveSection(sectionId); document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    handleExportCSV: async () => { if (selectedEventId) await api.reports.exportCsv(selectedEventId); },
    handlePrintPDF: () => window.print(),
    isEditModalOpen, setIsEditModalOpen, editTab, setEditTab, editForm, setEditForm,
    isSavingReport, isResettingReport, saveFeedback, handleOpenEditModal, handleSaveReport, handleResetToAi, handleRefreshStaleNarrative,
    ...sec,
  };
}

import { useState, useCallback, useEffect } from 'react';
import { api } from '../../../services/api';
import type { IExhibitorBooth, IExhibitorBoothVisitor } from '../../../types/exhibitor';
import { exportBoothVisitorsCsv } from './boothCsvHelper';

export const useBoothVisitors = (
  booths: IExhibitorBooth[],
  selectedBoothId: string | null,
  fetchBooths: () => Promise<void>
) => {
  const [loggingVisitorBooth, setLoggingVisitorBooth] = useState<IExhibitorBooth | null>(null);
  const [visitorName, setVisitorName] = useState('');
  const [visitorEmail, setVisitorEmail] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [visitorNotes, setVisitorNotes] = useState('');
  const [isSubmittingVisitor, setIsSubmittingVisitor] = useState(false);
  const [visitorError, setVisitorError] = useState<string | null>(null);
  const [visitorSuccess, setVisitorSuccess] = useState<string | null>(null);

  const [viewingVisitorsBooth, setViewingVisitorsBooth] = useState<IExhibitorBooth | null>(null);
  const [visitorsList, setVisitorsList] = useState<IExhibitorBoothVisitor[]>([]);
  const [isLoadingVisitors, setIsLoadingVisitors] = useState(false);
  const [deletingVisitorId, setDeletingVisitorId] = useState<string | null>(null);

  const [inlineVisitors, setInlineVisitors] = useState<Record<string, IExhibitorBoothVisitor[]>>({});
  const [loadingInlineVisitors, setLoadingInlineVisitors] = useState<Record<string, boolean>>({});

  const loadInlineVisitors = useCallback(async (boothId: string) => {
    setLoadingInlineVisitors((prev) => ({ ...prev, [boothId]: true }));
    try {
      const list = await api.exhibitors.getBoothVisitors(boothId);
      setInlineVisitors((prev) => ({ ...prev, [boothId]: list }));
    } catch {
      setInlineVisitors((prev) => ({ ...prev, [boothId]: [] }));
    } finally {
      setLoadingInlineVisitors((prev) => ({ ...prev, [boothId]: false }));
    }
  }, []);

  useEffect(() => {
    if (booths.length > 0) {
      booths.forEach((b) => {
        if (b.status === 'confirmed' && (b.turnout?.totalVisitorsLogged || 0) > 0) {
          loadInlineVisitors(b.id);
        }
      });
    }
  }, [booths, loadInlineVisitors]);

  useEffect(() => {
    if (selectedBoothId) {
      const target = booths.find((b) => b.id === selectedBoothId);
      if (target && target.status === 'confirmed') loadInlineVisitors(target.id);
    }
  }, [selectedBoothId, booths, loadInlineVisitors]);

  const handleDeleteInlineVisitor = async (boothId: string, visitorId: string) => {
    setDeletingVisitorId(visitorId);
    try {
      await api.exhibitors.deleteBoothVisitor(boothId, visitorId);
      setInlineVisitors((prev) => ({ ...prev, [boothId]: (prev[boothId] || []).filter((v) => v.id !== visitorId) }));
      setVisitorsList((prev) => prev.filter((v) => v.id !== visitorId));
      fetchBooths();
    } catch (err: any) {
      alert(err.message || 'Failed to delete visitor record.');
    } finally {
      setDeletingVisitorId(null);
    }
  };

  const handleExportInlineCSV = (booth: IExhibitorBooth) => {
    exportBoothVisitorsCsv(booth, inlineVisitors[booth.id] || visitorsList);
  };

  const handleLogVisitor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loggingVisitorBooth) return;
    if (!visitorName.trim()) return setVisitorError('Visitor name is required.');
    setIsSubmittingVisitor(true);
    setVisitorError(null);
    try {
      await api.exhibitors.addBoothVisitor(loggingVisitorBooth.id, {
        visitorName: visitorName.trim(),
        visitorEmail: visitorEmail.trim() || undefined,
        visitorPhone: visitorPhone.trim() || undefined,
        notes: visitorNotes.trim() || undefined,
      });
      setVisitorSuccess(`Visitor "${visitorName.trim()}" logged successfully!`);
      setVisitorName('');
      setVisitorEmail('');
      setVisitorPhone('');
      setVisitorNotes('');
      fetchBooths();
      loadInlineVisitors(loggingVisitorBooth.id);
      setTimeout(() => { setLoggingVisitorBooth(null); setVisitorSuccess(null); }, 1500);
    } catch (err: any) {
      setVisitorError(err.message || 'Failed to log booth visitor.');
    } finally {
      setIsSubmittingVisitor(false);
    }
  };

  const handleOpenVisitorsList = async (booth: IExhibitorBooth) => {
    setViewingVisitorsBooth(booth);
    setIsLoadingVisitors(true);
    try {
      setVisitorsList(await api.exhibitors.getBoothVisitors(booth.id));
    } catch {
      setVisitorsList([]);
    } finally {
      setIsLoadingVisitors(false);
    }
  };

  const handleDeleteVisitor = async (visitorId: string) => {
    if (!viewingVisitorsBooth) return;
    setDeletingVisitorId(visitorId);
    try {
      await api.exhibitors.deleteBoothVisitor(viewingVisitorsBooth.id, visitorId);
      setVisitorsList((prev) => prev.filter((v) => v.id !== visitorId));
      fetchBooths();
    } catch (err: any) {
      alert(err.message || 'Failed to delete visitor record.');
    } finally {
      setDeletingVisitorId(null);
    }
  };

  const handleExportCSV = () => {
    if (viewingVisitorsBooth) exportBoothVisitorsCsv(viewingVisitorsBooth, visitorsList);
  };

  return {
    loggingVisitorBooth, setLoggingVisitorBooth, visitorName, setVisitorName, visitorEmail, setVisitorEmail,
    visitorPhone, setVisitorPhone, visitorNotes, setVisitorNotes, isSubmittingVisitor, visitorError,
    setVisitorError, visitorSuccess, setVisitorSuccess, viewingVisitorsBooth, setViewingVisitorsBooth,
    visitorsList, isLoadingVisitors, deletingVisitorId, inlineVisitors, loadingInlineVisitors,
    handleDeleteInlineVisitor, handleExportInlineCSV, handleLogVisitor, handleOpenVisitorsList,
    handleDeleteVisitor, handleExportCSV,
  };
};

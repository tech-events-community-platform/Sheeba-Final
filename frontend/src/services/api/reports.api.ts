import type { SponsorReportData } from '../../types/attendance';
import { requestApi } from './client';
import { exportFallbackSponsorReportCsv, getFallbackSponsorReport } from './reports.fallback';

function triggerCsvDownload(blob: Blob, eventId: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `sheba-event-report-${eventId}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export const reportsApi = {
  getEventReport: async (eventId: string): Promise<SponsorReportData> => {
    try {
      const res = await requestApi(`/reports/events/${eventId}`);
      if (res.data) return res.data;
    } catch (err: any) {
      if (err?.status === 403 || err?.status === 401) throw err;
      try {
        const res2 = await requestApi(`/reports/${eventId}`);
        if (res2.data) return res2.data;
      } catch (err2: any) {
        if (err2?.status === 403 || err2?.status === 401) throw err2;
        console.warn('Backend report fetch fallback:', err2);
      }
    }
    return reportsApi.getSponsorReport(eventId);
  },

  getSponsorReport: getFallbackSponsorReport,

  exportCsv: async (eventId: string): Promise<void> => {
    try {
      let res: any;
      try {
        res = await requestApi(`/reports/events/${eventId}/export`);
      } catch (err: any) {
        if (err?.status === 403 || err?.status === 401) throw err;
        res = await requestApi(`/reports/${eventId}/export`);
      }
      if (res instanceof Blob) {
        triggerCsvDownload(res, eventId);
        return;
      }
    } catch (e: any) {
      if (e?.status === 403 || e?.status === 401) throw e;
      console.warn('Export CSV fallback:', e);
    }
    return reportsApi.exportSponsorReportCsv(eventId);
  },

  exportSponsorReportCsv: exportFallbackSponsorReportCsv,

  updateEventReport: async (
    eventId: string,
    data: { aiNarrative?: Partial<SponsorReportData['aiNarrative']>; customNotes?: string; customSections?: any[] }
  ): Promise<SponsorReportData> => {
    try {
      const res = await requestApi(`/reports/events/${eventId}`, { method: 'PUT', body: JSON.stringify(data) });
      if (res.data) return res.data;
    } catch (err: any) {
      if (err?.status === 403 || err?.status === 401) throw err;
      try {
        const res2 = await requestApi(`/reports/${eventId}`, { method: 'PUT', body: JSON.stringify(data) });
        if (res2.data) return res2.data;
      } catch (err2: any) {
        if (err2?.status === 403 || err2?.status === 401) throw err2;
        console.warn('Backend report update fallback:', err2);
      }
    }
    const report = await reportsApi.getSponsorReport(eventId);
    return {
      ...report,
      aiNarrative: { ...report.aiNarrative, ...(data.aiNarrative || {}) } as any,
      customNotes: data.customNotes !== undefined ? data.customNotes : report.customNotes,
      isCustomized: true,
      updatedAt: new Date().toISOString(),
    };
  },

  resetEventReport: async (eventId: string): Promise<SponsorReportData> => {
    try {
      const res = await requestApi(`/reports/events/${eventId}/reset`, { method: 'POST' });
      if (res.data) return res.data;
    } catch (err: any) {
      if (err?.status === 403 || err?.status === 401) throw err;
      try {
        const res2 = await requestApi(`/reports/${eventId}/reset`, { method: 'POST' });
        if (res2.data) return res2.data;
      } catch (err2: any) {
        if (err2?.status === 403 || err2?.status === 401) throw err2;
        console.warn('Backend report reset fallback:', err2);
      }
    }
    return reportsApi.getSponsorReport(eventId);
  },
};

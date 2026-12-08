import type { IExhibitorBooth, IExhibitorBoothVisitor } from '../../../types/exhibitor';

export const isEventUpcoming = (dateStr?: string): boolean => {
  if (!dateStr) return true;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return true;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d.getTime() >= today.getTime();
};

export const exportBoothVisitorsCsv = (booth: IExhibitorBooth, list: IExhibitorBoothVisitor[]) => {
  if (!list || list.length === 0) return;
  const header = ['Visitor Name', 'Email', 'Phone', 'Notes', 'Date Logged'];
  const rows = list.map((v) => [
    `"${v.visitorName.replace(/"/g, '""')}"`,
    `"${(v.visitorEmail || '').replace(/"/g, '""')}"`,
    `"${(v.visitorPhone || '').replace(/"/g, '""')}"`,
    `"${(v.notes || '').replace(/"/g, '""')}"`,
    `"${new Date(v.createdAt).toLocaleString()}"`,
  ]);
  const csvContent = 'data:text/csv;charset=utf-8,' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `booth_visitors_${(booth.businessName || 'export').toLowerCase().replace(/\s+/g, '_')}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

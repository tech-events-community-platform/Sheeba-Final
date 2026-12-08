import React from 'react';
import type { SponsorReportData, IReportSectionItem } from '../../../types/attendance';

export type ReportEditTab =
  | 'summary'
  | 'background'
  | 'delivery'
  | 'orgs'
  | 'interests'
  | 'engagement'
  | 'findings'
  | 'conclusion'
  | 'notes';

export interface RenderSectionProps {
  section: IReportSectionItem;
  index: number;
  report: SponsorReportData;
  selectedEventId: string;
  renderActions: (section: IReportSectionItem, index: number, customButtons?: React.ReactNode) => React.ReactNode;
  openEditModal: (tab: ReportEditTab) => void;
  openEditCustomModal: (section: IReportSectionItem) => void;
  renderFormattedNotes: (text: string) => React.ReactNode;
  onExportCsv: () => void;
  editButton: (label: string, title: string, onClick: () => void) => React.ReactNode;
}

export interface ReportGroupRenderContext extends RenderSectionProps {
  sectionNumber: number;
  totalOrgs: number;
  totalBadgeRecords: number;
  uniqueBadgeHolders: number;
}

export const valOrNotRecorded = (v?: string | null) => (v && v.trim() ? v.trim() : 'Not recorded');

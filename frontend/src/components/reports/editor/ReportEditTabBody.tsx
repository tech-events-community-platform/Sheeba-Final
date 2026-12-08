import React from 'react';
import type { ReportEditTab } from '../sections/reportSectionTypes';
import type { ReportEditFormState } from './useReportPage';

interface ReportEditTabBodyProps {
  editTab: ReportEditTab;
  editForm: ReportEditFormState;
  setEditForm: React.Dispatch<React.SetStateAction<ReportEditFormState>>;
}

export const ReportEditTabBody: React.FC<ReportEditTabBodyProps> = ({ editTab, editForm, setEditForm }) => {
  const field = (label: string, key: keyof ReportEditFormState, rows = 5, mono = false) => (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wider text-[#63474D] mb-1">{label}</label>
      <textarea
        rows={rows}
        value={editForm[key]}
        onChange={(e) => setEditForm({ ...editForm, [key]: e.target.value })}
        className={`w-full p-4 rounded-2xl border border-gray-300 text-xs sm:text-sm leading-relaxed bg-[#FAF7F5] ${mono ? 'font-mono' : ''}`}
      />
    </div>
  );

  switch (editTab) {
    case 'summary': return field('01. Executive Overview (~100–150 words recommended for 8-page PDF)', 'executiveSummary', 8);
    case 'background': return <div className="space-y-4">{field('02. Event Background (~80–120 words recommended)', 'eventBackground')}{field('Strategic Objectives', 'objectives')}</div>;
    case 'delivery': return <div className="space-y-4">{field('03. Program Delivery Narrative', 'deliveryNarrative')}{field('04. Audience Overview Narrative', 'audienceOverview')}</div>;
    case 'orgs': return field('05. Organizations & Institutional Reach Narrative', 'organizationsNarrative', 7);
    case 'interests': return <div className="space-y-4">{field('06. Areas of Interest Narrative', 'interestsNarrative')}{field('07. Attendee Motivation Narrative', 'motivationNarrative')}</div>;
    case 'engagement': return field('08. Engagement & Participation Narrative', 'engagementNarrative', 7);
    case 'findings': return <div className="space-y-4">{field('11. Key Empirical Notes', 'communityFindings')}{field('12. Future Programming Action', 'futureProgramming', 4)}</div>;
    case 'conclusion': return <div className="space-y-4">{field('13. Sponsor, Partner & Exhibitor Impact Summary', 'partnerImpactSummary')}{field('14. Strategic Conclusion', 'strategicConclusion')}</div>;
    case 'notes':
      return (
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#63474D] mb-1">Organizer Session Notes &amp; Proceedings</label>
          <p className="text-xs text-gray-500 mb-2">Documented agenda sessions or speakers listed here appear in Section 02 and feed Section 03 without AI invention.</p>
          <textarea rows={10} value={editForm.customNotes} onChange={(e) => setEditForm({ ...editForm, customNotes: e.target.value })} className="w-full p-4 rounded-2xl border border-gray-300 text-xs sm:text-sm font-mono leading-relaxed bg-[#FAF7F5]" />
        </div>
      );
    default: return null;
  }
};

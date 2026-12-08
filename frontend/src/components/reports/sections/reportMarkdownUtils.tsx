import type { IReportSectionItem } from '../../../types/attendance';

export const DEFAULT_STANDARD_SECTIONS: IReportSectionItem[] = [
  { id: 'sec-exec-summary', key: 'sec-exec-summary', title: 'Executive Summary & Impact Overview', type: 'standard' },
  { id: 'sec-about-event', key: 'sec-about-event', title: 'Event Context, Background & Strategic Objectives', type: 'standard' },
  { id: 'sec-delivery', key: 'sec-delivery', title: 'Program Delivery & Event Execution', type: 'standard' },
  { id: 'sec-audience', key: 'sec-audience', title: 'Audience Reach & Participant Profile', type: 'standard' },
  { id: 'sec-orgs', key: 'sec-orgs', title: 'Organizations, Institutions & Community Reach', type: 'standard' },
  { id: 'sec-interests', key: 'sec-interests', title: 'Areas of Interest & Thematic Alignment', type: 'standard' },
  { id: 'sec-motivations', key: 'sec-motivations', title: 'Attendee Motivation & Participation Objectives', type: 'standard' },
  { id: 'sec-engagement', key: 'sec-engagement', title: 'Engagement, Attendance & Participation Analytics', type: 'standard' },
  { id: 'sec-voice', key: 'sec-voice', title: 'Participant Experience & Feedback', type: 'standard' },
  { id: 'sec-ai-analysis', key: 'sec-ai-analysis', title: 'Audience Insights & AI-Assisted Analysis', type: 'standard' },
  { id: 'sec-findings', key: 'sec-findings', title: 'Key Empirical Findings & Event Outcomes', type: 'standard' },
  { id: 'sec-recommendations', key: 'sec-recommendations', title: 'Opportunities & Strategic Recommendations', type: 'standard' },
  { id: 'sec-partner-impact', key: 'sec-partner-impact', title: 'Sponsor, Partner & Exhibitor Impact', type: 'standard' },
  { id: 'sec-conclusion', key: 'sec-conclusion', title: 'Strategic Conclusion & Overall Impact Assessment', type: 'standard' },
  { id: 'sec-ledger', key: 'sec-ledger', title: 'Verified Attendee Register & Appendices', type: 'standard' },
];

export const normalizeStandardSectionTitles = (items: IReportSectionItem[]): IReportSectionItem[] =>
  items.map((item) => {
    const key = item.key || item.id;
    const matched = DEFAULT_STANDARD_SECTIONS.find((def) => def.id === key);
    return matched ? { ...item, title: matched.title } : item;
  });

export const getTabForSection = (
  sectionId: string,
): 'summary' | 'background' | 'delivery' | 'orgs' | 'interests' | 'engagement' | 'findings' | 'conclusion' | 'notes' => {
  switch (sectionId) {
    case 'sec-exec-summary': return 'summary';
    case 'sec-about-event': return 'background';
    case 'sec-delivery':
    case 'sec-audience': return 'delivery';
    case 'sec-orgs': return 'orgs';
    case 'sec-interests':
    case 'sec-motivations': return 'interests';
    case 'sec-engagement': return 'engagement';
    case 'sec-voice':
    case 'sec-ai-analysis':
    case 'sec-findings':
    case 'sec-recommendations': return 'findings';
    case 'sec-partner-impact':
    case 'sec-conclusion': return 'conclusion';
    default: return 'notes';
  }
};

export const renderInlineMarkdown = (line: string) =>
  line.split(/(\*\*.*?\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**')
      ? <strong key={i} className="font-bold text-[#2D1F23]">{part.slice(2, -2)}</strong>
      : part,
  );

export const renderFormattedNotes = (text: string) => {
  if (!text) return null;
  return text.split(/\n\n+/).map((block, idx) => {
    const trimmed = block.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith('# ')) return <h2 key={idx} className="font-serif text-base font-bold text-[#2D1F23] pt-1">{trimmed.replace(/^#\s+/, '')}</h2>;
    if (trimmed.startsWith('## ')) return <h3 key={idx} className="font-serif text-sm font-bold text-[#2D1F23] pt-1 border-b border-[#E8DDD7]/60">{trimmed.replace(/^##\s+/, '')}</h3>;
    if (trimmed.startsWith('### ')) return <h4 key={idx} className="font-serif text-xs font-bold text-[#63474D] pt-1">{trimmed.replace(/^###\s+/, '')}</h4>;
    if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
      const items = trimmed.split(/\n[*|-]\s+/).filter(Boolean);
      return (
        <ul key={idx} className="space-y-1 pl-1 my-1">
          {items.map((item, itemIdx) => (
            <li key={itemIdx} className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FFA686] mt-1.5 shrink-0" />
              <span className="flex-1 leading-relaxed">{renderInlineMarkdown(item.replace(/^[*|-]\s+/, ''))}</span>
            </li>
          ))}
        </ul>
      );
    }
    return <p key={idx} className="leading-relaxed">{renderInlineMarkdown(trimmed)}</p>;
  });
};

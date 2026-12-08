import React from 'react';
import {
  ReportSectionFrame,
  NarrativeProvenancePill,
  getTotalOrganizationsCount,
  getTotalBadgeRecords,
  getUniqueBadgeHolders,
} from './ReportSectionBlocks';
import type { RenderSectionProps, ReportGroupRenderContext } from './sections/reportSectionTypes';
import { renderExecutiveSummarySection, renderAboutEventSection } from './sections/ExecutiveContextSections';
import { renderDeliverySection, renderAudienceSection } from './sections/DeliveryAudienceSections';
import { renderOrgsSection, renderInterestsSection, renderMotivationsSection } from './sections/OrgsTopicsSections';
import { renderEngagementSection, renderVoiceSection, renderAiAnalysisSection } from './sections/EngagementFeedbackSections';
import { renderFindingsSection, renderRecommendationsSection, renderPartnerImpactSection } from './sections/FindingsPartnerSections';
import { renderConclusionSection, renderLedgerSection } from './sections/ConclusionLedgerSections';

export type { RenderSectionProps };

const SECTION_RENDERERS: Record<string, (ctx: ReportGroupRenderContext) => React.ReactNode> = {
  'sec-exec-summary': renderExecutiveSummarySection,
  'sec-about-event': renderAboutEventSection,
  'sec-delivery': renderDeliverySection,
  'sec-audience': renderAudienceSection,
  'sec-orgs': renderOrgsSection,
  'sec-interests': renderInterestsSection,
  'sec-motivations': renderMotivationsSection,
  'sec-engagement': renderEngagementSection,
  'sec-voice': renderVoiceSection,
  'sec-ai-analysis': renderAiAnalysisSection,
  'sec-findings': renderFindingsSection,
  'sec-recommendations': renderRecommendationsSection,
  'sec-partner-impact': renderPartnerImpactSection,
  'sec-conclusion': renderConclusionSection,
  'sec-ledger': renderLedgerSection,
};

export const UniversalReportSectionRenderer: React.FC<RenderSectionProps> = (props) => {
  const { section, index, report, renderActions, openEditCustomModal, renderFormattedNotes, editButton } = props;
  const sectionNumber = index + 1;

  if (section.type === 'custom') {
    return (
      <ReportSectionFrame
        id={section.id}
        sectionNumber={sectionNumber}
        title={section.title}
        provenance={<NarrativeProvenancePill reportData={report} />}
        actions={renderActions(section, index, editButton('Edit Section', 'Edit Custom Section', () => openEditCustomModal(section)))}
      >
        <div className="text-xs text-gray-800 leading-relaxed space-y-2 print:text-[8.8pt]">
          {section.content ? renderFormattedNotes(section.content) : <p className="text-xs text-gray-400 italic">No content added to this custom section yet.</p>}
        </div>
      </ReportSectionFrame>
    );
  }

  const renderer = SECTION_RENDERERS[section.key || section.id];
  if (!renderer) return null;

  return (
    <>
      {renderer({
        ...props,
        sectionNumber,
        totalOrgs: getTotalOrganizationsCount(report),
        totalBadgeRecords: getTotalBadgeRecords(report),
        uniqueBadgeHolders: getUniqueBadgeHolders(report),
      })}
    </>
  );
};

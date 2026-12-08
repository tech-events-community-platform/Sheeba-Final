import {
  AINarrativeReport,
  EventContextForAI,
  getEventTypeFocus,
  ReportMetricsForAI,
  sanitizePII,
} from './gemini/geminiTypes';
import { REPORT_RESPONSE_SCHEMA } from './gemini/geminiSchema';
import { verifyAndGroundNarrative } from './gemini/narrativeVerifier';
import { buildDeterministicNarrative } from './gemini/deterministicNarrative';

export type { EventContextForAI, AINarrativeReport, ReportMetricsForAI };

export class GeminiService {
  public static verifyAndGroundNarrative = verifyAndGroundNarrative;
  public static buildDeterministicNarrative = buildDeterministicNarrative;

  static async generateReportNarrative(
    event: EventContextForAI,
    metrics: ReportMetricsForAI
  ): Promise<AINarrativeReport> {
    const apiKey = process.env.GEMINI_API_KEY;
    const fallbackReport = GeminiService.buildDeterministicNarrative(event, metrics);

    if (!apiKey) {
      return fallbackReport;
    }

    const roleValidCount = metrics.roleResponseStats?.validResponses ?? 0;
    const roleUnansweredCount =
      metrics.roleResponseStats?.unanswered ?? Math.max(metrics.totalRegistered - roleValidCount, 0);
    const goalValidCount = metrics.goalResponseStats?.validResponses ?? 0;
    const preRegCount = metrics.registrationWindowStats?.preEventCount ?? metrics.totalRegistered;
    const postRegCount = metrics.registrationWindowStats?.postEventCount ?? 0;
    const orgTotal = metrics.totalOrganizationsCount ?? (metrics.topOrganizations?.length || 0);
    const orgAffiliationsTotal =
      metrics.totalOrganizationAffiliations ??
      (metrics.topOrganizations || []).reduce((acc, o) => acc + (o.count || 0), 0);
    const badgeData = metrics.badgeDistribution || { attended: 0, participant: 0, winner: 0, speaker: 0 };
    const totalBadgesIssued =
      metrics.totalBadgeRecords ??
      (badgeData.attended + badgeData.participant + badgeData.winner + badgeData.speaker);
    const uniqueBadged = metrics.uniqueBadgeHolders ?? Math.min(metrics.totalAttended, totalBadgesIssued);

    const prompt = `
Prepare a concise, evidence-based SHEEBA INSTITUTIONAL EVENT IMPACT REPORT.
${getEventTypeFocus(event.type)}

=== VERIFIED EVENT CONTEXT ===
- Title: "${event.title}"
- Type: "${event.type || 'Event'}"
- Date / Time: "${event.date || 'Not recorded'}" / "${event.time || 'Not recorded'}"
- Location / Venue: "${event.location || 'Not recorded'}" / "${event.venueName || 'Not recorded'}"
- Organizer: "${event.organizerName || 'Not recorded'}"
- Official Description: "${sanitizePII(event.description || 'Not provided')}"
- Organizer Session Notes (extract agendaItems or speakers strictly if documented here, else leave arrays empty): "${sanitizePII(event.organizerNotes || 'None provided')}"

=== RECONCILED METRICS SNAPSHOT (LAYER 2 VERIFIED) ===
- Reconciliation: ${JSON.stringify(metrics.reconciliationStats || {})}
- Registrations: totalRegistered=${metrics.totalRegistered}, preEvent=${preRegCount}, postEvent=${postRegCount}, final72Hours=${metrics.registrationWindowStats?.final72HoursCount ?? 0}
- Attendance: verifiedUniqueAttendees=${metrics.totalAttended}, checkInScanRecords=${metrics.totalCheckInRecords ?? metrics.totalAttended}, attendanceRate=${metrics.attendanceRate}%
- Badges: uniqueBadgeHolders=${uniqueBadged}, totalBadgeRecords=${totalBadgesIssued}, distribution=${JSON.stringify(badgeData)}
- Profile / Stage (${roleValidCount} valid / ${metrics.totalRegistered} registered, ${roleUnansweredCount} unanswered, dimension=${metrics.roleResponseStats?.dimensionType || 'participant_role'}): ${JSON.stringify(metrics.rolesBreakdown || [])}
- Organizations (${orgTotal} distinct / ${orgAffiliationsTotal} affiliations): top=${JSON.stringify((metrics.topOrganizations || []).slice(0, 15))}, sectors=${JSON.stringify(metrics.organizationSectors || {})}
- Interests: ${JSON.stringify(metrics.sampleInterests || [])}
- Motivations (${goalValidCount} valid): ${JSON.stringify(metrics.goalsBreakdown || [])}
- Hourly Check-ins: ${JSON.stringify(metrics.hourlyCheckIns || [])}
- Post-Event Feedback Reviews (ONLY source for attendeeVoice / testimonials): ${JSON.stringify(metrics.feedbackSummary || { totalFeedbackSubmissions: 0, anonymizedTestimonials: [] })}
- Sponsors & Exhibitors (event_vendors): ${JSON.stringify(metrics.sponsorsAndExhibitors || [])}
- Custom Registration Q&A (NOT feedback testimonials): ${JSON.stringify(metrics.customQA || [])}

=== EDITORIAL LENGTH & EVIDENCE RULES (6-8 A4 PAGE PDF TARGET) ===
1. Keep executiveSummary ~100-140 words; eventBackground ~70-110 words (synthesized, NEVER copy description verbatim twice or repeat paragraphs); analytical fields 45-85 words; subsections 20-45 words.
2. NEVER invent metrics, speakers, sessions, sponsors, ROI/leads, or quotations.
3. attendeeVoice MUST ONLY quote verbatim from feedbackSummary.anonymizedTestimonials. If totalFeedbackSubmissions == 0, return []. NEVER treat customQA registration answers as feedback.
4. Distinguish registrations, unique attendees, check-in scans, unique badge holders (${uniqueBadged}), badge records (${totalBadgesIssued}), and distinct organizations (${orgTotal}) vs affiliations (${orgAffiliationsTotal}).
5. Return 5-7 findingsStructured items and 5-7 priorityActionPlan items (Priority: High | Medium | Standard).
6. Never use hyperbolic filler ("unprecedented success", "transformative impact") or claim cryptographic/immutable/tamper-proof guarantees.
7. Never include emails or phone numbers anywhere.
Return strictly valid JSON matching the schema.
`;

    const candidateModels = ['gemini-3.5-flash-lite', 'gemini-3-flash-preview', 'gemini-3.5-flash'];

    for (const model of candidateModels) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              systemInstruction: {
                parts: [
                  {
                    text: 'You are an institutional event assessment analyst. Write concise, structured, neutral, evidence-based JSON matching the schema. Report only facts present in the payload and respect word budgets for an 8-page A4 report.',
                  },
                ],
              },
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0,
                topP: 0.1,
                responseMimeType: 'application/json',
                responseSchema: REPORT_RESPONSE_SCHEMA,
              },
            }),
          }
        );

        if (!response.ok) {
          console.warn(`Model ${model} returned HTTP ${response.status}. Trying next...`);
          continue;
        }

        const data = await response.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawText) continue;

        const cleaned = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(cleaned);

        if (parsed.executiveSummary) {
          const candidateReport: AINarrativeReport = {
            executiveSummary: parsed.executiveSummary,
            eventBackground: parsed.eventBackground || '',
            objectives: parsed.objectives || '',
            deliveryNarrative: parsed.deliveryNarrative || '',
            audienceOverview: parsed.audienceOverview || '',
            experienceNarrative: parsed.experienceNarrative || '',
            organizationsNarrative: parsed.organizationsNarrative || '',
            interestsNarrative: parsed.interestsNarrative || '',
            motivationNarrative: parsed.motivationNarrative || '',
            engagementNarrative: parsed.engagementNarrative || '',
            communityFindings: parsed.communityFindings || '',
            attendeeVoice: Array.isArray(parsed.attendeeVoice) ? parsed.attendeeVoice : [],
            audienceDeepAnalysis: parsed.audienceDeepAnalysis || {
              profile: '',
              keyThemes: '',
              emergingInterests: '',
              communityOpportunities: '',
            },
            performanceAnalysis: parsed.performanceAnalysis || '',
            keyFindings: Array.isArray(parsed.keyFindings) ? parsed.keyFindings : [],
            structuredRecommendations: parsed.structuredRecommendations || {
              futureProgramming: '',
              mentorship: '',
              communityDevelopment: '',
            },
            partnerImpactSummary: parsed.partnerImpactSummary || '',
            strategicConclusion: parsed.strategicConclusion || '',
            institutionalStructure: parsed.institutionalStructure,
          };

          return GeminiService.verifyAndGroundNarrative(candidateReport, fallbackReport, metrics);
        }
      } catch (modelErr) {
        console.warn(`Model ${model} execution error:`, modelErr);
      }
    }

    console.warn('All Gemini models failed, using deterministic institutional narrative.');
    return fallbackReport;
  }
}

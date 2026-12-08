import { AINarrativeReport, EventContextForAI, ReportMetricsForAI } from './geminiTypes';
import { buildDeterministicInstitutionalStructure } from './deterministicInstitutional';

export function buildDeterministicNarrative(
  event: EventContextForAI,
  metrics: ReportMetricsForAI
): AINarrativeReport {
  const roleValidCount = metrics.roleResponseStats?.validResponses ?? 0;
  const roleUnansweredCount =
    metrics.roleResponseStats?.unanswered ?? Math.max(metrics.totalRegistered - roleValidCount, 0);
  const goalValidCount = metrics.goalResponseStats?.validResponses ?? 0;
  const goalUnansweredCount =
    metrics.goalResponseStats?.unanswered ?? Math.max(metrics.totalRegistered - goalValidCount, 0);
  const preRegCount = metrics.registrationWindowStats?.preEventCount ?? metrics.totalRegistered;
  const postRegCount = metrics.registrationWindowStats?.postEventCount ?? 0;
  const final72Count = metrics.registrationWindowStats?.final72HoursCount ?? 0;
  const orgTotal = metrics.totalOrganizationsCount ?? (metrics.topOrganizations?.length || 0);
  const orgAffiliationsTotal =
    metrics.totalOrganizationAffiliations ??
    (metrics.topOrganizations || []).reduce((acc, o) => acc + (o.count || 0), 0);
  const isStartupStage = metrics.roleResponseStats?.dimensionType === 'startup_stage';
  const badgeData = metrics.badgeDistribution || { attended: 0, participant: 0, winner: 0, speaker: 0 };
  const totalBadgesIssued =
    metrics.totalBadgeRecords ??
    (badgeData.attended + badgeData.participant + badgeData.winner + badgeData.speaker);
  const uniqueBadged = metrics.uniqueBadgeHolders ?? Math.min(metrics.totalAttended, totalBadgesIssued);

  const hasRoles = Boolean(metrics.rolesBreakdown && metrics.rolesBreakdown.length > 0);
  const hasOrgs = Boolean(metrics.topOrganizations && metrics.topOrganizations.length > 0);
  const hasGoals = Boolean(metrics.goalsBreakdown && metrics.goalsBreakdown.length > 0);
  const hasInterests = Boolean(metrics.sampleInterests && metrics.sampleInterests.length > 0);
  const fb = metrics.feedbackSummary;
  const hasFeedback = Boolean(fb && fb.totalFeedbackSubmissions > 0);

  const topRoles = hasRoles
    ? metrics.rolesBreakdown!.slice(0, 5).map((r) => `${r.role} (${r.count}, ${r.percentage}%)`).join(', ')
    : 'No profile responses were recorded during registration';

  const topOrgs = hasOrgs
    ? metrics.topOrganizations!.slice(0, 6).map((o) => `${o.name} (${o.count})`).join(', ')
    : 'No verified organizational affiliations were recorded';

  const topGoals = hasGoals
    ? metrics.goalsBreakdown!.slice(0, 5).map((g) => `${g.goal} (${g.percentage}%)`).join(', ')
    : 'No specific attendee goals were recorded';

  const topInterests = hasInterests
    ? metrics.sampleInterests!.slice(0, 6).join(', ')
    : 'No specific technical interests were recorded';

  const eventTypeLabel = event.type ? `${event.type.charAt(0).toUpperCase()}${event.type.slice(1)}` : 'In-Person Event';

  const executiveSummary =
    metrics.totalRegistered === 0
      ? `${event.title} (${eventTypeLabel}) currently records 0 registrations. Verified turnout, participant demographics, and engagement indicators will populate once registrations and QR check-ins are logged.`
      : `${event.title}, hosted by ${event.organizerName || 'the organizer'}${event.date ? ` on ${event.date}` : ''}${event.location ? ` in ${event.location}` : ''}, recorded ${metrics.totalRegistered} unique registration(s) and ${metrics.totalAttended} verified physical attendee(s) (${metrics.attendanceRate}% turnout rate).\n\n${
          hasRoles
            ? `Across ${roleValidCount} valid ${isStartupStage ? 'venture stage' : 'profile'} response(s) out of ${metrics.totalRegistered} registrations, primary segments included ${topRoles}.`
            : 'No demographic profile responses were captured.'
        } ${
          hasOrgs
            ? `Participants submitted ${orgAffiliationsTotal} affiliation entries spanning ${orgTotal} distinct normalized organization(s).`
            : 'No organizational affiliations were recorded.'
        }`;

  const eventBackground = `${event.title} was organized by ${event.organizerName || 'the host organizer'} as a ${eventTypeLabel.toLowerCase()} in ${event.location || 'the host city'}${event.date ? ` on ${event.date}` : ''}. The program brought registered participants together under structured event tracking and QR attendance verification.`;
  const objectives = `The event aimed to convene targeted participants around its published program scope while maintaining verifiable registration and door check-in telemetry via Sheeba.`;
  const delivery = `Of ${metrics.totalRegistered} registered participant(s)${
    postRegCount > 0 ? ` (${preRegCount} pre/on-event and ${postRegCount} post-event entries)` : ''
  }, ${metrics.totalAttended} unique attendees were verified through Sheeba QR check-ins (${metrics.attendanceRate}% conversion; ${metrics.totalCheckInRecords ?? metrics.totalAttended} check-in scan record(s)).`;

  const audienceOverview = hasRoles
    ? `Based on ${roleValidCount} valid registration response(s) out of ${metrics.totalRegistered} registrations (${roleUnansweredCount} unanswered), ${isStartupStage ? 'venture stages' : 'participant profiles'} comprised: ${topRoles}.`
    : `Of ${metrics.totalRegistered} registered participants, no profile or demographic responses were collected.`;
  const experienceNarrative = hasRoles
    ? `Percentages reflect the ${roleValidCount} valid survey respondents rather than solely the ${metrics.totalAttended} verified attendees.`
    : 'Data unavailable for participant career or maturity stage distribution.';
  const organizationsNarrative = hasOrgs
    ? `Registrations recorded ${orgAffiliationsTotal} valid organization affiliation(s) across ${orgTotal} distinct normalized organization(s), led by ${topOrgs}. Participant affiliations are distinct from formal corporate sponsors.`
    : 'No verified institutional or corporate affiliations were submitted during registration.';
  const interestsNarrative = hasInterests
    ? `Explicitly selected interests from registration included ${topInterests}.`
    : 'No topic or sector interest responses were collected during registration.';
  const motivationNarrative = hasGoals
    ? `Among ${goalValidCount} valid responses (${goalUnansweredCount} unanswered), reported objectives were: ${topGoals}.`
    : 'No registration motivation responses were captured.';
  const engagementNarrative = `${uniqueBadged} unique verified attendee(s) received ${totalBadgesIssued} badge record(s) (${badgeData.attended} Attended, ${badgeData.participant} Participant, ${badgeData.speaker} Speaker badges, ${badgeData.winner} Winner badges). Speaker badge counts track platform badge awards and do not conflict with speakers documented separately in organizer notes.`;

  const attendeeVoice = hasFeedback
    ? fb!.anonymizedTestimonials.slice(0, 5).map((t) => ({
        quote: t.quote,
        theme: `Rating: ${t.rating}/5 (${t.reviewerLabel})`,
        explanation: t.isVerifiedAttendee
          ? 'Verified attendee review submitted via event feedback.'
          : 'Registered participant review submitted via event feedback.',
      }))
    : [];

  const communityFindings =
    metrics.customQA && metrics.customQA.length > 0
      ? `${metrics.customQA.length} custom registration question(s) recorded written participant inputs (kept separate from post-event feedback).`
      : 'No custom registration Q&A responses were recorded.';

  const findingsStructured = [
    {
      title: 'Registration & Door Conversion',
      metricOrEvidence: `${metrics.totalAttended} verified attendees / ${metrics.totalRegistered} registrations (${metrics.attendanceRate}%)`,
      significance: `Establishes verified physical follow-through from ${preRegCount} pre/on-event sign-ups${postRegCount > 0 ? ` (${postRegCount} post-event excluded from pre-event momentum)` : ''}.`,
    },
    {
      title: 'Organizational Reach & Normalization',
      metricOrEvidence: `${orgTotal} distinct organizations across ${orgAffiliationsTotal} affiliation entries`,
      significance: hasOrgs
        ? `Demonstrates cross-entity participation led by ${metrics.topOrganizations![0].name}; unverified job titles excluded.`
        : 'No institutional affiliation data recorded.',
    },
    {
      title: isStartupStage ? 'Venture Maturity Mix' : 'Audience Profile Coverage',
      metricOrEvidence: hasRoles ? `${roleValidCount}/${metrics.totalRegistered} valid responses (${topRoles})` : 'Not recorded',
      significance: hasRoles
        ? `Clarifies registered cohort composition with explicit ${roleUnansweredCount} unanswered tracking.`
        : 'Collecting standardized profile tags in future editions will strengthen segmentation.',
    },
    {
      title: 'Credential & Check-In Integrity',
      metricOrEvidence: `${uniqueBadged} unique holders / ${totalBadgesIssued} badge records`,
      significance: 'Distinguishes individual attendee reach from multi-badge issuance per participant.',
    },
    {
      title: 'Post-Event Feedback & Rating Signal',
      metricOrEvidence: hasFeedback
        ? `${fb!.averageRating}/5 avg rating across ${fb!.totalFeedbackSubmissions} submission(s)`
        : '0 post-event reviews submitted',
      significance: hasFeedback
        ? `Verified participant feedback provides direct outcome sentiment (${fb!.verifiedAttendeeReviewCount} from checked-in attendees).`
        : 'Adding a structured post-event feedback workflow will capture direct participant satisfaction.',
    },
  ];

  const priorityActionPlan = [
    {
      action: hasFeedback
        ? 'Incorporate recurring participant improvement themes into the next edition agenda.'
        : 'Launch a targeted post-event feedback survey within 24 hours of check-in close.',
      supportingFinding: 'Post-Event Feedback & Rating Signal',
      priority: 'High',
      timeframe: '0–14 Days',
    },
    {
      action: `Follow up with the ${orgTotal} recorded participant organization(s) using structured partner outreach.`,
      supportingFinding: 'Organizational Reach & Normalization',
      priority: 'High',
      timeframe: '14–30 Days',
    },
    {
      action:
        final72Count > 0
          ? `Schedule reminder campaigns 72 hours pre-event where ${final72Count} registrations concentrated.`
          : 'Standardize registration close cutoffs in EAT to prevent post-event sign-ups.',
      supportingFinding: 'Registration & Door Conversion',
      priority: 'Medium',
      timeframe: 'Next Edition Prep',
    },
    {
      action: 'Ensure organizer session notes capture structured Time | Session | Speaker records in portal.',
      supportingFinding: 'Program Delivery Documentation',
      priority: 'Medium',
      timeframe: 'Next Edition Prep',
    },
    {
      action: 'Link confirmed sponsors and exhibitors directly inside event vendor workflows for measurable tracking.',
      supportingFinding: 'Sponsor & Exhibitor Reporting',
      priority: 'Standard',
      timeframe: '30–60 Days',
    },
  ];

  const sponsorRecords = metrics.sponsorsAndExhibitors || [];
  const confirmedSponsors = sponsorRecords.filter((s) => s.status === 'confirmed' && s.source === 'sponsorship');
  const confirmedExhibitors = sponsorRecords.filter((s) => s.status === 'confirmed' && s.source !== 'sponsorship');

  const partnerImpactSummary = `${event.title} reached ${metrics.totalRegistered} registered participants and ${metrics.totalAttended} verified in-person attendees (${metrics.attendanceRate}%). ${
    confirmedSponsors.length > 0
      ? `${confirmedSponsors.length} confirmed sponsor record(s) documented.`
      : 'No formal sponsorship contracts were linked on Sheeba for this event.'
  } ${
    confirmedExhibitors.length > 0
      ? `${confirmedExhibitors.length} confirmed exhibitor(s) recorded (${metrics.exhibitorLeadSummary?.totalBoothVisitorsTracked ?? 0} tracked booth leads).`
      : ''
  }`.trim();

  const strategicConclusion = `${event.title} achieved a ${metrics.attendanceRate}% verified check-in conversion (${metrics.totalAttended}/${metrics.totalRegistered}) across ${orgTotal} distinct organizations, issuing ${totalBadgesIssued} badges to ${uniqueBadged} unique holders.`;

  const sectors = metrics.organizationSectors;
  const sectorText = sectors
    ? `Academic (${sectors.academicAndResearch.length}), Private Sector (${sectors.privateSector.length}), Government (${sectors.governmentAndPublic.length}), Civil/NGO (${sectors.developmentAndCivilSociety.length}), Unclassified (${sectors.otherOrUnclassified.length}).`
    : 'Sector breakdown unavailable.';

  return {
    executiveSummary,
    eventBackground,
    objectives,
    deliveryNarrative: delivery,
    audienceOverview,
    experienceNarrative,
    organizationsNarrative,
    interestsNarrative,
    motivationNarrative,
    engagementNarrative,
    communityFindings,
    attendeeVoice,
    audienceDeepAnalysis: {
      profile: audienceOverview,
      keyThemes: hasInterests ? `Interests centered on ${topInterests}.` : 'Interest tags unavailable.',
      emergingInterests: hasInterests ? `Topic demand includes ${topInterests}.` : 'Not recorded.',
      communityOpportunities: sectorText,
    },
    performanceAnalysis: delivery,
    keyFindings: findingsStructured.map((f) => ({ title: f.title, evidence: `${f.metricOrEvidence}. ${f.significance}` })),
    structuredRecommendations: {
      futureProgramming: priorityActionPlan[0].action,
      mentorship: priorityActionPlan[2].action,
      communityDevelopment: priorityActionPlan[1].action,
    },
    partnerImpactSummary,
    eventIntroduction: eventBackground,
    demographicAnalysis: audienceOverview,
    thematicTakeaways: interestsNarrative,
    impactHighlights: findingsStructured.slice(0, 4).map((f) => `${f.title}: ${f.metricOrEvidence}`),
    recommendations: priorityActionPlan.slice(0, 3).map((p) => p.action),
    strategicConclusion,
    institutionalStructure: buildDeterministicInstitutionalStructure({
      event,
      metrics,
      eventTypeLabel,
      hasRoles,
      hasOrgs,
      hasInterests,
      hasFeedback,
      topRoles,
      topInterests,
      orgTotal,
      roleUnansweredCount,
      postRegCount,
      final72Count,
      badgeData,
      delivery,
      audienceOverview,
      strategicConclusion,
      sectorText,
      findingsStructured,
      priorityActionPlan,
    }),
    _meta: { source: 'deterministic' },
  };
}

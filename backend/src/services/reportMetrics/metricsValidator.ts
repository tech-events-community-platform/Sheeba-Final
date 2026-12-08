import { ReportConsistencyCheck, ReportConsistencyValidation, SponsorReportData } from '../../types';
import { CanonicalAggregatedMetrics } from './metricsTypes';

export function findNarrativeCountConflicts(
  narrative: SponsorReportData['aiNarrative'] | undefined | null,
  metrics: Pick<
    CanonicalAggregatedMetrics,
    'totalRegistered' | 'totalAttended' | 'roleResponseStats' | 'registrationWindowStats' | 'totalBadgeRecords' | 'uniqueBadgeHolders'
  >
): string[] {
  if (!narrative) return [];
  const conflicts: string[] = [];

  const allowedRegCounts = new Set<number>([
    metrics.totalRegistered,
    metrics.registrationWindowStats.preEventCount,
    metrics.roleResponseStats.validResponses,
  ]);
  const allowedAttCounts = new Set<number>([
    metrics.totalAttended,
    metrics.uniqueBadgeHolders,
  ]);

  const sectionsToCheck: Array<{ label: string; text?: string }> = [
    { label: 'Section 1 (Executive Summary)', text: narrative.executiveSummary },
    { label: 'Section 3 (Program Delivery)', text: narrative.deliveryNarrative },
    { label: 'Section 4 (Who the Event Reached)', text: narrative.audienceOverview },
    { label: 'Section 8 (Engagement & Participation)', text: narrative.engagementNarrative },
    { label: 'Section 13 (Sponsor, Partner & Exhibitor Impact)', text: narrative.partnerImpactSummary },
    { label: 'Section 14 (Strategic Conclusion)', text: narrative.strategicConclusion },
  ];

  const regRegex = /\b(\d+)\s+(?:registered\s+participant\(s\)|registered\s+participants|registered\s+candidates|registrations?|registrants?)\b/gi;
  const attRegex = /\b(\d+)\s+(?:verified\s+(?:in-person\s+)?attendee\(s\)|verified\s+(?:in-person\s+)?attendees?|checked-in\s+attendees?|verified\s+participants?)\b/gi;

  for (const sec of sectionsToCheck) {
    if (!sec.text) continue;
    let match: RegExpExecArray | null;
    regRegex.lastIndex = 0;
    while ((match = regRegex.exec(sec.text)) !== null) {
      const num = parseInt(match[1], 10);
      if (!isNaN(num) && !allowedRegCounts.has(num)) {
        conflicts.push(
          `${sec.label} mentions "${match[0]}" while canonical registrations = ${metrics.totalRegistered}.`
        );
      }
    }

    attRegex.lastIndex = 0;
    while ((match = attRegex.exec(sec.text)) !== null) {
      const num = parseInt(match[1], 10);
      if (!isNaN(num) && !allowedAttCounts.has(num)) {
        conflicts.push(
          `${sec.label} mentions "${match[0]}" while canonical verified attendees = ${metrics.totalAttended}.`
        );
      }
    }
  }

  return conflicts;
}

export function validateReportConsistency(
  report: Pick<
    SponsorReportData,
    | 'totalRegistered'
    | 'totalAttended'
    | 'attendanceRate'
    | 'totalCheckInRecords'
    | 'badgeDistribution'
    | 'uniqueBadgeHolders'
    | 'totalBadgeRecords'
    | 'registrationsOverTime'
    | 'postEventRegistrationsOverTime'
    | 'registrationWindowStats'
    | 'rolesBreakdown'
    | 'roleResponseStats'
    | 'goalsBreakdown'
    | 'goalResponseStats'
    | 'interestsBreakdown'
    | 'interestResponseStats'
    | 'topOrganizations'
    | 'totalOrganizationsCount'
    | 'organizationSectors'
    | 'reconciliationStats'
    | 'aiNarrative'
  >
): ReportConsistencyValidation {
  const checks: ReportConsistencyCheck[] = [];
  const warnings: string[] = [];

  const expectedRate =
    report.totalRegistered > 0
      ? parseFloat(((report.totalAttended / report.totalRegistered) * 100).toFixed(1))
      : 0;
  const attendanceValid =
    report.totalAttended >= 0 &&
    report.totalAttended <= report.totalRegistered &&
    Math.abs(report.attendanceRate - expectedRate) <= 0.1;

  checks.push({
    key: 'attendance_rate_consistency',
    passed: attendanceValid,
    message: attendanceValid
      ? `Attendance (${report.totalAttended}/${report.totalRegistered} = ${report.attendanceRate}%) matches canonical roster.`
      : `Attendance mismatch: ${report.totalAttended}/${report.totalRegistered} with rate ${report.attendanceRate}% (expected ${expectedRate}%).`,
  });

  const bd = report.badgeDistribution || { attended: 0, participant: 0, winner: 0, speaker: 0 };
  const summedBadges = (bd.attended || 0) + (bd.participant || 0) + (bd.winner || 0) + (bd.speaker || 0);
  const totalBadgeRecords = report.totalBadgeRecords ?? summedBadges;
  const uniqueHolders = report.uniqueBadgeHolders ?? 0;
  const badgesValid =
    totalBadgeRecords === summedBadges && uniqueHolders <= report.totalRegistered && uniqueHolders <= totalBadgeRecords;

  checks.push({
    key: 'badge_holder_separation',
    passed: badgesValid,
    message: badgesValid
      ? `${uniqueHolders} unique badge holder(s) hold ${totalBadgeRecords} total badge record(s).`
      : `Badge mismatch: totalBadgeRecords=${totalBadgeRecords}, sum=${summedBadges}, uniqueHolders=${uniqueHolders}.`,
  });

  const preSum = (report.registrationsOverTime || []).reduce((acc, row) => acc + (row.count || 0), 0);
  const postSum = (report.postEventRegistrationsOverTime || []).reduce((acc, row) => acc + (row.count || 0), 0);
  const timelineValid = preSum + postSum === report.totalRegistered;
  checks.push({
    key: 'timeline_window_reconciliation',
    passed: timelineValid,
    message: timelineValid
      ? `Timeline sums (${preSum} pre/on-event + ${postSum} post-event) equal ${report.totalRegistered} registrations.`
      : `Timeline sum (${preSum} + ${postSum} = ${preSum + postSum}) does not equal totalRegistered (${report.totalRegistered}).`,
  });
  if (postSum > 0) {
    warnings.push(
      `${postSum} registration(s) are timestamped after the event day cutoff and are separated from pre-event acquisition metrics.`
    );
  }

  const totalOrgs = report.totalOrganizationsCount ?? (report.topOrganizations?.length || 0);
  const sectorSum = report.organizationSectors
    ? report.organizationSectors.governmentAndPublic.length +
      report.organizationSectors.privateSector.length +
      report.organizationSectors.academicAndResearch.length +
      report.organizationSectors.developmentAndCivilSociety.length +
      report.organizationSectors.otherOrUnclassified.length
    : totalOrgs;
  const orgsValid = totalOrgs >= (report.topOrganizations?.length || 0) && sectorSum === totalOrgs;
  checks.push({
    key: 'organization_count_consistency',
    passed: orgsValid,
    message: orgsValid
      ? `Total organizations (${totalOrgs}) reconciles across sectoral categories and table preview.`
      : `Organization reconciliation mismatch: total=${totalOrgs}, sectorSum=${sectorSum}.`,
  });

  const rStats = report.roleResponseStats;
  const rolesValid =
    !rStats ||
    (rStats.validResponses + rStats.unanswered === report.totalRegistered &&
      (report.rolesBreakdown || []).every((r) => r.count <= rStats.validResponses));
  checks.push({
    key: 'profile_denominator_consistency',
    passed: rolesValid,
    message: rolesValid
      ? rStats
        ? `Profile responses (${rStats.validResponses} valid + ${rStats.unanswered} unanswered) reconcile to ${report.totalRegistered} registrations.`
        : 'Profile response stats reconciled.'
      : 'Participant profile breakdown counts exceed valid respondent denominator.',
  });

  const narrativeConflicts = findNarrativeCountConflicts(report.aiNarrative, {
    totalRegistered: report.totalRegistered,
    totalAttended: report.totalAttended,
    roleResponseStats: report.roleResponseStats || {
      validResponses: 0,
      unanswered: report.totalRegistered,
      totalRegistrations: report.totalRegistered,
    },
    registrationWindowStats: report.registrationWindowStats || {
      preEventCount: report.totalRegistered,
      postEventCount: 0,
      totalCount: report.totalRegistered,
      cutoffIso: '',
      final72HoursCount: 0,
      final72HoursRateOfTotal: 0,
      final72HoursRateOfPreEvent: 0,
    },
    totalBadgeRecords,
    uniqueBadgeHolders: uniqueHolders,
  });
  const narrativeAligned = narrativeConflicts.length === 0;
  checks.push({
    key: 'narrative_count_alignment',
    passed: narrativeAligned,
    message: narrativeAligned
      ? 'Narrative counts match canonical report telemetry.'
      : narrativeConflicts[0],
  });
  warnings.push(...narrativeConflicts);

  for (const chk of checks) {
    if (!chk.passed) {
      warnings.push(chk.message);
    }
  }

  return {
    isValid: checks.every((c) => c.passed),
    checkedAt: new Date().toISOString(),
    checks,
    warnings: Array.from(new Set(warnings)),
  };
}

import crypto from 'crypto';
import { SponsorReportData, UserRole } from '../../types';
import { EventService } from '../event.service';
import { GeminiService } from '../gemini.service';
import { CacheService } from '../cache.service';
import { ReportMetricsAggregator } from '../reportMetrics';
import { fetchReportTelemetry } from './reportQueries';

export async function getEventReport(
  eventId: string,
  userId?: string,
  userRole?: UserRole,
  forceRefresh: boolean = false
): Promise<SponsorReportData> {
  const event = await EventService.getEventById(eventId);
  if (!event) {
    const err: any = new Error('Event not found.');
    err.statusCode = 404;
    throw err;
  }

  const isOwner = event.organizerId === userId;
  const isAdmin = userRole?.toLowerCase() === 'admin';
  if (!isOwner && !isAdmin) {
    const err: any = new Error('Forbidden. You are not authorized to view reports for this event.');
    err.statusCode = 403;
    throw err;
  }

  const cacheKey = `report:v3:${event.id}`;
  if (!forceRefresh) {
    const cached = await CacheService.get<SponsorReportData>(cacheKey);
    if (cached) return cached;
  }

  const fullRoster = await EventService.getEventRoster(event.id);
  const activeRoster = fullRoster.filter((attendee) => attendee.approvalStatus !== 'rejected');

  const {
    badgeCounts,
    uniqueBadgeHolders,
    totalCheckInRecords,
    hourlyCheckIns,
    reviewsSummary,
    sponsorsAndExhibitors,
    exhibitorLeadSummary,
    savedRow,
  } = await fetchReportTelemetry(event);

  const canonical = ReportMetricsAggregator.aggregate({
    eventDate: event.rawDate || event.date,
    roster: activeRoster,
    badgeCounts,
    uniqueBadgeHolders,
    totalCheckInRecords,
    hourlyCheckIns,
    customQuestions: event.customQuestions || [],
    reviewsSummary,
  });

  const customNotes = savedRow?.custom_notes || '';
  const eventContextForAI = {
    title: event.title,
    description: event.description,
    type: event.type,
    date: event.date,
    time: event.time,
    location: event.location,
    venueName: event.venueName,
    organizerName: event.organizerName,
    organizerNotes: customNotes || undefined,
  };

  const metricsForAI = {
    totalRegistered: canonical.totalRegistered,
    totalAttended: canonical.totalAttended,
    totalCheckInRecords: canonical.totalCheckInRecords,
    attendanceRate: canonical.attendanceRate,
    badgeDistribution: canonical.badgeDistribution,
    uniqueBadgeHolders: canonical.uniqueBadgeHolders,
    totalBadgeRecords: canonical.totalBadgeRecords,
    registrationWindowStats: canonical.registrationWindowStats,
    rolesBreakdown: canonical.rolesBreakdown,
    roleResponseStats: canonical.roleResponseStats,
    topOrganizations: canonical.topOrganizations,
    totalOrganizationsCount: canonical.totalOrganizationsCount,
    totalOrganizationAffiliations: canonical.totalOrganizationAffiliations,
    organizationSectors: canonical.organizationSectors,
    reconciliationStats: canonical.reconciliationStats,
    feedbackSummary: canonical.feedbackSummary,
    exhibitorLeadSummary,
    goalsBreakdown: canonical.goalsBreakdown,
    goalResponseStats: canonical.goalResponseStats,
    sampleInterests: canonical.sampleInterests,
    interestResponseStats: canonical.interestResponseStats,
    hourlyCheckIns: canonical.hourlyCheckIns,
    customQA: canonical.customQA,
    sponsorsAndExhibitors,
  };

  const snapshotTime = new Date().toISOString();
  const metricsHash = crypto
    .createHash('sha256')
    .update(
      JSON.stringify({
        totalRegistered: canonical.totalRegistered,
        totalAttended: canonical.totalAttended,
        totalCheckInRecords: canonical.totalCheckInRecords,
        attendanceRate: canonical.attendanceRate,
        badgeCounts: canonical.badgeDistribution,
        uniqueBadgeHolders: canonical.uniqueBadgeHolders,
        totalBadgeRecords: canonical.totalBadgeRecords,
        registrationWindowStats: canonical.registrationWindowStats,
        rolesBreakdown: canonical.rolesBreakdown,
        roleResponseStats: canonical.roleResponseStats,
        topOrganizations: canonical.topOrganizations,
        totalOrganizationsCount: canonical.totalOrganizationsCount,
        totalOrganizationAffiliations: canonical.totalOrganizationAffiliations,
        goalsBreakdown: canonical.goalsBreakdown,
        goalResponseStats: canonical.goalResponseStats,
        interestsBreakdown: canonical.interestsBreakdown,
        interestResponseStats: canonical.interestResponseStats,
        feedbackSummary: canonical.feedbackSummary,
        customQA: canonical.customQA,
        sponsorsAndExhibitors,
      })
    )
    .digest('hex')
    .slice(0, 16);

  let finalNarrative: any = null;
  let isCustomized = false;
  let customSections: SponsorReportData['customSections'] = [];
  let reportUpdatedAt = '';
  let isNarrativeStale = false;
  let narrativeSource: 'ai' | 'deterministic' | 'organizer_edited' = 'deterministic';
  const historicalSnapshotDiff: string[] = [];

  if (!forceRefresh && savedRow) {
    const savedNarrative =
      typeof savedRow.ai_narrative === 'string' ? JSON.parse(savedRow.ai_narrative) : savedRow.ai_narrative;
    isCustomized = true;
    narrativeSource = 'organizer_edited';
    if (savedRow.custom_sections) {
      customSections =
        typeof savedRow.custom_sections === 'string' ? JSON.parse(savedRow.custom_sections) : savedRow.custom_sections;
    } else if (savedNarrative && Array.isArray(savedNarrative.customSections)) {
      customSections = savedNarrative.customSections;
    }
    const savedMetricsHash = savedNarrative?._meta?.metricsHash;
    const narrativeConflicts = ReportMetricsAggregator.findNarrativeCountConflicts(savedNarrative, canonical);
    isNarrativeStale = Boolean(!savedMetricsHash || savedMetricsHash !== metricsHash);

    if (savedMetricsHash && savedMetricsHash !== metricsHash) {
      historicalSnapshotDiff.push(
        `Saved narrative snapshot (${savedMetricsHash}) differs from current telemetry hash (${metricsHash}).`
      );
    }
    if (narrativeConflicts.length > 0) historicalSnapshotDiff.push(...narrativeConflicts);

    if (isNarrativeStale || narrativeConflicts.length > 0) {
      const freshDeterministic = GeminiService.buildDeterministicNarrative(eventContextForAI, metricsForAI);
      finalNarrative = {
        ...GeminiService.verifyAndGroundNarrative(savedNarrative, freshDeterministic, metricsForAI),
        _meta: { ...(savedNarrative?._meta || {}), source: 'organizer_edited' },
      };
    } else {
      finalNarrative = savedNarrative;
    }
    reportUpdatedAt = savedRow.updated_at ? new Date(savedRow.updated_at).toISOString() : '';
  }

  if (!finalNarrative) {
    finalNarrative = await GeminiService.generateReportNarrative(eventContextForAI, metricsForAI);
    narrativeSource = finalNarrative?._meta?.source === 'ai' ? 'ai' : 'deterministic';
    finalNarrative._meta = {
      ...(finalNarrative._meta || {}),
      source: narrativeSource,
      metricsHash,
      generatedAt: snapshotTime,
    };
  }

  const consistencyValidation = ReportMetricsAggregator.validateReportConsistency({
    ...canonical,
    aiNarrative: finalNarrative,
  });

  const reportData: SponsorReportData = {
    eventId: event.id,
    eventTitle: event.title,
    eventDescription: event.description,
    eventType: event.type,
    eventDate: event.date,
    eventLocation: event.location,
    organizerName: event.organizerName,
    customQuestions: event.customQuestions || [],
    totalRegistered: canonical.totalRegistered,
    totalAttended: canonical.totalAttended,
    totalCheckInRecords: canonical.totalCheckInRecords,
    attendanceRate: canonical.attendanceRate,
    badgeDistribution: canonical.badgeDistribution,
    uniqueBadgeHolders: canonical.uniqueBadgeHolders,
    totalBadgeRecords: canonical.totalBadgeRecords,
    registrationsOverTime: canonical.registrationsOverTime,
    postEventRegistrationsOverTime: canonical.postEventRegistrationsOverTime,
    registrationWindowStats: canonical.registrationWindowStats,
    hourlyCheckIns: canonical.hourlyCheckIns,
    attendees: activeRoster,
    rolesBreakdown: canonical.rolesBreakdown,
    roleResponseStats: canonical.roleResponseStats,
    topOrganizations: canonical.topOrganizations,
    totalOrganizationsCount: canonical.totalOrganizationsCount,
    totalOrganizationAffiliations: canonical.totalOrganizationAffiliations,
    organizationSectors: canonical.organizationSectors,
    reconciliationStats: canonical.reconciliationStats,
    feedbackSummary: canonical.feedbackSummary,
    exhibitorLeadSummary,
    metricOrigins: canonical.metricOrigins,
    snapshotMetadata: {
      generatedAt: snapshotTime,
      metricsHash,
      historicalSnapshotDiff: historicalSnapshotDiff.length > 0 ? historicalSnapshotDiff : undefined,
    },
    sponsorsAndExhibitors,
    goalsBreakdown: canonical.goalsBreakdown,
    goalResponseStats: canonical.goalResponseStats,
    interestsBreakdown: canonical.interestsBreakdown,
    interestResponseStats: canonical.interestResponseStats,
    sampleInterests: canonical.interestsBreakdown.map((i) => i.name),
    consistencyValidation,
    aiNarrative: finalNarrative,
    customNotes,
    customSections,
    isCustomized,
    isNarrativeStale,
    narrativeSource,
    metricsHash,
    updatedAt: reportUpdatedAt || undefined,
  };

  await CacheService.set(`report:v3:${event.id}`, reportData, 600);
  if (eventId !== event.id) {
    await CacheService.set(`report:v3:${eventId}`, reportData, 600);
  }

  return reportData;
}

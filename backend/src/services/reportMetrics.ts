import { computeEventDayExpiration } from '../utils/qr.util';
import {
  AttendeeRosterItem,
  ReportFeedbackSummary,
  ReportMetricOrigin,
  ReportReconciliationStats,
  ReportRegistrationWindowStats,
} from '../types';
import {
  CanonicalAggregatedMetrics,
  CanonicalMetricAggregationInput,
  ReviewRecordInput,
} from './reportMetrics/metricsTypes';
import {
  categorizeOrganizationSector,
  cleanValue,
  DAY_KEY_FORMATTER,
  formatAddisDateKey,
  isLikelyValidOrganization,
  MONTH_DAY_FORMATTER,
  normalizeOrganizationKey,
  redactPII,
  sanitizeReviewerLabel,
  totalCheckInScanRecordsNote,
} from './reportMetrics/metricsHelpers';
import { extractRosterDimensions } from './reportMetrics/rosterDimensions';
import { findNarrativeCountConflicts, validateReportConsistency } from './reportMetrics/metricsValidator';

export type { ReviewRecordInput, CanonicalMetricAggregationInput, CanonicalAggregatedMetrics };

export class ReportMetricsAggregator {
  static cleanValue = cleanValue;
  static redactPII = redactPII;
  static sanitizeReviewerLabel = sanitizeReviewerLabel;
  static normalizeOrganizationKey = normalizeOrganizationKey;
  static isLikelyValidOrganization = isLikelyValidOrganization;
  static categorizeOrganizationSector = categorizeOrganizationSector;
  static formatAddisDateKey = formatAddisDateKey;
  static findNarrativeCountConflicts = findNarrativeCountConflicts;
  static validateReportConsistency = validateReportConsistency;

  static aggregate(input: CanonicalMetricAggregationInput): CanonicalAggregatedMetrics {
    const nonRejectedRoster = (input.roster || []).filter(
      (attendee) => attendee.approvalStatus !== 'rejected'
    );
    const rawRegistrationRecords = nonRejectedRoster.length;

    const dedupMap = new Map<string, AttendeeRosterItem>();
    for (const item of nonRejectedRoster) {
      const key = (item.attendeeId || item.id || item.email || item.registrationId || '').toLowerCase();
      const existing = dedupMap.get(key);
      if (!existing) {
        dedupMap.set(key, item);
      } else {
        const mergedStatus =
          existing.status === 'Checked in' || item.status === 'Checked in' ? 'Checked in' : 'Registered';
        const mergedBadges = Array.from(new Set([...(existing.badges || []), ...(item.badges || [])]));
        dedupMap.set(key, {
          ...existing,
          status: mergedStatus,
          badges: mergedBadges,
          answers: { ...(existing.answers || {}), ...(item.answers || {}) },
        });
      }
    }

    const activeRoster = Array.from(dedupMap.values());
    const duplicateParticipantsMerged = Math.max(rawRegistrationRecords - activeRoster.length, 0);
    const totalRegistered = activeRoster.length;
    const totalAttended = activeRoster.filter((a) => a.status === 'Checked in').length;
    const attendanceRate =
      totalRegistered > 0 ? parseFloat(((totalAttended / totalRegistered) * 100).toFixed(1)) : 0;

    const badgeDistribution = {
      attended: Number(input.badgeCounts?.attended || 0),
      participant: Number(input.badgeCounts?.participant || 0),
      winner: Number(input.badgeCounts?.winner || 0),
      speaker: Number(input.badgeCounts?.speaker || 0),
    };
    const totalBadgeRecords =
      badgeDistribution.attended + badgeDistribution.participant + badgeDistribution.winner + badgeDistribution.speaker;
    const uniqueBadgeHolders = Math.min(Number(input.uniqueBadgeHolders || 0), totalRegistered);

    const cutoffDate = computeEventDayExpiration(input.eventDate);
    const cutoffMs = cutoffDate.getTime();
    const window72hStartMs = cutoffMs - 72 * 60 * 60 * 1000;
    const preBuckets = new Map<string, { label: string; count: number }>();
    const postBuckets = new Map<string, { label: string; count: number }>();
    let preEventCount = 0;
    let postEventCount = 0;
    let final72HoursCount = 0;

    for (const attendee of activeRoster) {
      const rawTs = attendee.registeredAtIso || attendee.registrationDate;
      const parsedTs = rawTs ? new Date(rawTs) : null;
      if (!parsedTs || isNaN(parsedTs.getTime())) {
        preEventCount += 1;
        const prev = preBuckets.get('unknown') || { label: 'Undated', count: 0 };
        prev.count += 1;
        preBuckets.set('unknown', prev);
        continue;
      }

      const tsMs = parsedTs.getTime();
      const dayKey = DAY_KEY_FORMATTER.format(parsedTs);
      const dayLabel = MONTH_DAY_FORMATTER.format(parsedTs);

      if (tsMs > cutoffMs) {
        postEventCount += 1;
        const prev = postBuckets.get(dayKey) || { label: dayLabel, count: 0 };
        prev.count += 1;
        postBuckets.set(dayKey, prev);
      } else {
        preEventCount += 1;
        if (tsMs >= window72hStartMs) final72HoursCount += 1;
        const prev = preBuckets.get(dayKey) || { label: dayLabel, count: 0 };
        prev.count += 1;
        preBuckets.set(dayKey, prev);
      }
    }

    const registrationsOverTime = Array.from(preBuckets.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, entry]) => ({ date: entry.label, count: entry.count }));

    const postEventRegistrationsOverTime = Array.from(postBuckets.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, entry]) => ({ date: entry.label, count: entry.count }));

    const registrationWindowStats: ReportRegistrationWindowStats = {
      preEventCount,
      postEventCount,
      totalCount: totalRegistered,
      cutoffIso: cutoffDate.toISOString(),
      final72HoursCount,
      final72HoursRateOfTotal:
        totalRegistered > 0 ? parseFloat(((final72HoursCount / totalRegistered) * 100).toFixed(1)) : 0,
      final72HoursRateOfPreEvent:
        preEventCount > 0 ? parseFloat(((final72HoursCount / preEventCount) * 100).toFixed(1)) : 0,
    };

    const questionList: Array<{ id: string; text: string }> = [];
    if (Array.isArray(input.customQuestions)) {
      input.customQuestions.forEach((question) => {
        const text = String(question.questionText || question.title || '').trim();
        if (text) questionList.push({ id: String(question.id || ''), text });
      });
    }

    const dim = extractRosterDimensions(activeRoster, questionList);
    const totalOrganizationsCount = dim.validOrgEntries.length;
    const totalOrganizationAffiliations = dim.validOrgEntries.reduce((sum, e) => sum + e.count, 0);
    const topOrganizations = dim.validOrgEntries.slice(0, 15);
    const isStartupStageDimension =
      Boolean(dim.matchedRoleQuestionLabel && dim.matchedRoleQuestionLabel.toLowerCase().includes('stage')) ||
      dim.rolesBreakdown.some((r) => /mvp|idea stage|launched|generating revenue|scaling|pre-seed|seed/i.test(r.role));

    const rawReviews = input.reviewsSummary?.reviews || [];
    const verifiedReviews = rawReviews.filter((r) => r.comment && r.comment.trim().length > 3);
    const feedbackSummary: ReportFeedbackSummary = {
      totalFeedbackSubmissions: Number(input.reviewsSummary?.totalReviews || 0),
      averageRating: Number(input.reviewsSummary?.averageRating || 0),
      verifiedAttendeeReviewCount: rawReviews.filter((r) => r.isVerifiedAttendee).length,
      ratingDistribution: input.reviewsSummary?.ratingDistribution || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      anonymizedTestimonials: verifiedReviews.slice(0, 5).map((r) => ({
        quote: redactPII(r.comment),
        rating: r.rating,
        isVerifiedAttendee: Boolean(r.isVerifiedAttendee),
        reviewerLabel: sanitizeReviewerLabel(r.userName, r.isAnonymous, r.isVerifiedAttendee),
      })),
    };

    const reconciliationStats: ReportReconciliationStats = {
      rawRegistrationRecords,
      uniqueParticipants: totalRegistered,
      duplicateParticipantsMerged,
      registeredParticipants: totalRegistered,
      verifiedUniqueAttendees: totalAttended,
      totalCheckInScanRecords: Number(input.totalCheckInRecords || 0),
      uniqueBadgeHolders,
      totalBadgeRecords,
      affiliationSubmissions: totalOrganizationAffiliations,
      distinctNormalizedOrganizations: totalOrganizationsCount,
      nonOrganizationEntriesExcluded: dim.nonOrganizationEntriesExcluded,
    };

    const metricOrigins: Record<string, ReportMetricOrigin> = {
      totalRegistered: {
        source: 'registrations (status=registered, deleted_at IS NULL, approval_status != rejected)',
        numerator: totalRegistered,
        denominator: totalRegistered,
        note: duplicateParticipantsMerged > 0
          ? `Deduplicated from ${rawRegistrationRecords} raw rows`
          : '1:1 unique participant registration count',
      },
      totalAttended: {
        source: 'check_ins / tickets / badge_awards (attended) reconciled per unique registrant',
        numerator: totalAttended,
        denominator: totalRegistered,
        note: `Rate: ${attendanceRate}% (${totalCheckInScanRecordsNote(input.totalCheckInRecords, totalAttended)})`,
      },
      uniqueBadgeHolders: {
        source: 'badge_awards (revoked_at IS NULL, COUNT DISTINCT user_id)',
        numerator: uniqueBadgeHolders,
        denominator: totalAttended,
        note: `${totalBadgeRecords} cumulative badge award rows issued across ${uniqueBadgeHolders} unique holders`,
      },
      rolesBreakdown: {
        source: 'registrations.answers matched profile/stage question',
        numerator: dim.roleRespondents,
        denominator: totalRegistered,
        note: `${Math.max(totalRegistered - dim.roleRespondents, 0)} unanswered/placeholder entries excluded from denominator`,
      },
      topOrganizations: {
        source: 'registrations.answers + users.organization (normalized & alias-merged)',
        numerator: totalOrganizationsCount,
        denominator: totalOrganizationAffiliations,
        note: `${dim.nonOrganizationEntriesExcluded} generic/job-title entries excluded`,
      },
      feedbackSummary: {
        source: 'event_reviews (deleted_at IS NULL)',
        numerator: feedbackSummary.totalFeedbackSubmissions,
        denominator: totalAttended || totalRegistered,
        note: 'Strictly sourced from post-event review submissions; registration Q&A excluded',
      },
    };

    return {
      totalRegistered,
      totalAttended,
      totalCheckInRecords: Number(input.totalCheckInRecords || 0),
      attendanceRate,
      badgeDistribution,
      uniqueBadgeHolders,
      totalBadgeRecords,
      registrationsOverTime,
      postEventRegistrationsOverTime,
      registrationWindowStats,
      hourlyCheckIns: input.hourlyCheckIns || [],
      rolesBreakdown: dim.rolesBreakdown,
      roleResponseStats: {
        validResponses: dim.roleRespondents,
        unanswered: Math.max(totalRegistered - dim.roleRespondents, 0),
        totalRegistrations: totalRegistered,
        questionLabel: dim.matchedRoleQuestionLabel,
        dimensionType: isStartupStageDimension ? 'startup_stage' : 'participant_role',
      },
      topOrganizations,
      totalOrganizationsCount,
      totalOrganizationAffiliations,
      organizationSectors: dim.organizationSectors,
      reconciliationStats,
      feedbackSummary,
      metricOrigins,
      goalsBreakdown: dim.goalsBreakdown,
      goalResponseStats: {
        validResponses: dim.goalRespondents,
        unanswered: Math.max(totalRegistered - dim.goalRespondents, 0),
        totalRegistrations: totalRegistered,
      },
      interestsBreakdown: dim.interestsBreakdown,
      interestResponseStats: {
        validResponses: dim.interestRespondents,
        unanswered: Math.max(totalRegistered - dim.interestRespondents, 0),
        totalRegistrations: totalRegistered,
      },
      sampleInterests: dim.sampleInterests,
      customQA: dim.customQA,
    };
  }
}

import { computeEventDayExpiration } from '../utils/qr.util';
import {
  AttendeeRosterItem,
  SponsorReportData,
  ReportConsistencyValidation,
  ReportConsistencyCheck,
  ReportResponsePopulationStats,
  ReportRegistrationWindowStats,
} from '../types';

export interface CanonicalMetricAggregationInput {
  eventDate: string | Date;
  roster: AttendeeRosterItem[];
  badgeCounts: {
    attended: number;
    participant: number;
    winner: number;
    speaker: number;
  };
  uniqueBadgeHolders: number;
  totalCheckInRecords: number;
  hourlyCheckIns: Array<{ hour: string; count: number }>;
  customQuestions?: Array<{ id?: string; questionText?: string; title?: string }>;
}

export interface CanonicalAggregatedMetrics {
  totalRegistered: number;
  totalAttended: number;
  totalCheckInRecords: number;
  attendanceRate: number;
  badgeDistribution: {
    attended: number;
    participant: number;
    winner: number;
    speaker: number;
  };
  uniqueBadgeHolders: number;
  totalBadgeRecords: number;
  registrationsOverTime: Array<{ date: string; count: number }>;
  postEventRegistrationsOverTime: Array<{ date: string; count: number }>;
  registrationWindowStats: ReportRegistrationWindowStats;
  hourlyCheckIns: Array<{ hour: string; count: number }>;
  rolesBreakdown: Array<{ role: string; count: number; percentage: number }>;
  roleResponseStats: ReportResponsePopulationStats;
  topOrganizations: Array<{ name: string; count: number }>;
  totalOrganizationsCount: number;
  totalOrganizationAffiliations: number;
  goalsBreakdown: Array<{ goal: string; count: number; percentage: number }>;
  goalResponseStats: ReportResponsePopulationStats;
  interestsBreakdown: Array<{ name: string; count: number; percentage: number }>;
  interestResponseStats: ReportResponsePopulationStats;
  sampleInterests: string[];
  customQA: Array<{ question: string; sampleAnswers: string[] }>;
}

const PLACEHOLDER_VALUES = new Set([
  '',
  'n/a',
  'na',
  'none',
  'nil',
  '-',
  '—',
  '--',
  'unknown',
  'not applicable',
  'null',
  'undefined',
]);

const MONTH_DAY_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: '2-digit',
  timeZone: 'Africa/Addis_Ababa',
});

const DAY_KEY_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: 'Africa/Addis_Ababa',
});

export class ReportMetricsAggregator {
  static cleanValue(raw: unknown): string {
    if (raw === null || raw === undefined) return '';
    const trimmed = String(raw).trim();
    if (PLACEHOLDER_VALUES.has(trimmed.toLowerCase())) {
      return '';
    }
    return trimmed;
  }

  static formatAddisDateKey(rawDate?: string | Date): string {
    if (!rawDate) return '';
    const d = rawDate instanceof Date ? rawDate : new Date(rawDate);
    if (isNaN(d.getTime())) return '';
    return DAY_KEY_FORMATTER.format(d);
  }

  static formatAddisShortLabel(rawDate: Date): string {
    return MONTH_DAY_FORMATTER.format(rawDate);
  }

  static aggregate(input: CanonicalMetricAggregationInput): CanonicalAggregatedMetrics {
    const activeRoster = (input.roster || []).filter(
      (attendee) => attendee.approvalStatus !== 'rejected'
    );

    const totalRegistered = activeRoster.length;
    const checkedInRoster = activeRoster.filter((attendee) => attendee.status === 'Checked in');
    const totalAttended = checkedInRoster.length;
    const attendanceRate =
      totalRegistered > 0
        ? parseFloat(((totalAttended / totalRegistered) * 100).toFixed(1))
        : 0;

    // Badges: separate unique holders from total badge rows awarded
    const badgeDistribution = {
      attended: Number(input.badgeCounts?.attended || 0),
      participant: Number(input.badgeCounts?.participant || 0),
      winner: Number(input.badgeCounts?.winner || 0),
      speaker: Number(input.badgeCounts?.speaker || 0),
    };
    const totalBadgeRecords =
      badgeDistribution.attended +
      badgeDistribution.participant +
      badgeDistribution.winner +
      badgeDistribution.speaker;
    const uniqueBadgeHolders = Math.min(Number(input.uniqueBadgeHolders || 0), totalRegistered);

    // Pre-event / event-day vs post-event registration window partitioning + exact 72h window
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
        const fallbackKey = 'unknown';
        const prev = preBuckets.get(fallbackKey) || { label: 'Undated', count: 0 };
        prev.count += 1;
        preBuckets.set(fallbackKey, prev);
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
        if (tsMs >= window72hStartMs) {
          final72HoursCount += 1;
        }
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

    // Custom question catalog
    const questionList: Array<{ id: string; text: string }> = [];
    if (Array.isArray(input.customQuestions)) {
      input.customQuestions.forEach((question) => {
        const text = String(question.questionText || question.title || '').trim();
        if (text) {
          questionList.push({
            id: String(question.id || ''),
            text,
          });
        }
      });
    }

    const roleCounts: Record<string, number> = {};
    // Case- and whitespace-insensitive deduplication map for organizations
    const orgNormalizedMap = new Map<string, { displayCounts: Map<string, number>; totalCount: number }>();
    const goalCounts: Record<string, number> = {};
    const interestCounts: Record<string, number> = {};
    const sampleInterests: string[] = [];

    let roleRespondents = 0;
    let goalRespondents = 0;
    let interestRespondents = 0;
    let matchedRoleQuestionLabel: string | undefined;

    for (const attendee of activeRoster) {
      const answers = attendee.answers || {};

      // -----------------------------
      // ROLE / STAGE PROFILE
      // -----------------------------
      let foundRole = this.cleanValue(answers.sheba_role || answers.role || '');

      if (!foundRole) {
        for (const [key, value] of Object.entries(answers)) {
          const cleanedVal = this.cleanValue(value);
          if (!cleanedVal) continue;

          const matchedQuestion = questionList.find((question) => question.id === key);
          const questionText = (matchedQuestion ? matchedQuestion.text : key).toLowerCase();

          if (
            questionText.includes('best describes you') ||
            questionText.includes('role') ||
            questionText.includes('profession') ||
            questionText.includes('occupation') ||
            questionText.includes('stage')
          ) {
            foundRole = cleanedVal;
            if (!matchedRoleQuestionLabel && matchedQuestion?.text) {
              matchedRoleQuestionLabel = matchedQuestion.text;
            }
            break;
          }
        }
      }

      if (foundRole) {
        roleRespondents += 1;
        roleCounts[foundRole] = (roleCounts[foundRole] || 0) + 1;
      }

      // -----------------------------
      // ORGANIZATION
      // -----------------------------
      let foundOrg = this.cleanValue(
        answers.sheba_organization || answers.organization || attendee.organization || ''
      );

      if (!foundOrg) {
        for (const [key, value] of Object.entries(answers)) {
          const cleanedVal = this.cleanValue(value);
          if (!cleanedVal) continue;

          const matchedQuestion = questionList.find((question) => question.id === key);
          const questionText = (matchedQuestion ? matchedQuestion.text : key).toLowerCase();

          if (
            questionText.includes('stage') ||
            questionText.includes('industry') ||
            questionText.includes('sector') ||
            questionText.includes('hoping')
          ) {
            continue;
          }

          if (
            questionText.includes('organization') ||
            questionText.includes('institution') ||
            questionText.includes('company') ||
            questionText.includes('affiliated') ||
            questionText.includes('name of your startup') ||
            questionText.includes('startup name') ||
            questionText.includes('startup')
          ) {
            foundOrg = cleanedVal;
            break;
          }
        }
      }

      if (foundOrg && foundOrg.length > 1) {
        const normKey = foundOrg.toLowerCase().replace(/\s+/g, ' ').trim();
        const cleanedDisplay = foundOrg.replace(/\s+/g, ' ').trim();
        const entry = orgNormalizedMap.get(normKey) || {
          displayCounts: new Map<string, number>(),
          totalCount: 0,
        };
        entry.totalCount += 1;
        entry.displayCounts.set(cleanedDisplay, (entry.displayCounts.get(cleanedDisplay) || 0) + 1);
        orgNormalizedMap.set(normKey, entry);
      }

      // -----------------------------
      // INTERESTS
      // -----------------------------
      let foundInterests: unknown = answers.sheba_interests || answers.interests || '';
      if (!foundInterests) {
        for (const [key, value] of Object.entries(answers)) {
          if (!value) continue;
          const matchedQuestion = questionList.find((question) => question.id === key);
          const questionText = (matchedQuestion ? matchedQuestion.text : key).toLowerCase();

          if (
            questionText.includes('interest') ||
            questionText.includes('expertise') ||
            questionText.includes('skills') ||
            questionText.includes('industry') ||
            questionText.includes('sector') ||
            questionText.includes('domain')
          ) {
            foundInterests = value;
            break;
          }
        }
      }

      if (foundInterests) {
        const list = Array.isArray(foundInterests)
          ? foundInterests
          : String(foundInterests).split(/[,;\n]/);
        let hadValidInterest = false;

        list.forEach((item) => {
          const cleaned = this.cleanValue(item);
          if (cleaned) {
            hadValidInterest = true;
            interestCounts[cleaned] = (interestCounts[cleaned] || 0) + 1;
            if (!sampleInterests.includes(cleaned)) {
              sampleInterests.push(cleaned);
            }
          }
        });

        if (hadValidInterest) {
          interestRespondents += 1;
        }
      }

      // -----------------------------
      // GOALS / MOTIVATIONS
      // -----------------------------
      let foundGoals: unknown = answers.sheba_goals || answers.goals || '';
      if (!foundGoals) {
        for (const [key, value] of Object.entries(answers)) {
          if (!value) continue;
          const matchedQuestion = questionList.find((question) => question.id === key);
          const questionText = (matchedQuestion ? matchedQuestion.text : key).toLowerCase();

          if (
            questionText.includes('hoping to gain') ||
            questionText.includes('hoping to get') ||
            questionText.includes('goal') ||
            questionText.includes('motivation') ||
            questionText.includes('objective') ||
            questionText.includes('why are you attending')
          ) {
            foundGoals = value;
            break;
          }
        }
      }

      if (foundGoals) {
        const list = Array.isArray(foundGoals) ? foundGoals : String(foundGoals).split(/[,;\n]/);
        let hadValidGoal = false;

        list.forEach((item) => {
          const cleaned = this.cleanValue(item);
          if (cleaned) {
            hadValidGoal = true;
            goalCounts[cleaned] = (goalCounts[cleaned] || 0) + 1;
          }
        });

        if (hadValidGoal) {
          goalRespondents += 1;
        }
      }
    }

    const rolesBreakdown = Object.entries(roleCounts)
      .map(([role, count]) => ({
        role,
        count,
        percentage: roleRespondents > 0 ? Math.round((count / roleRespondents) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    const goalsBreakdown = Object.entries(goalCounts)
      .map(([goal, count]) => ({
        goal,
        count,
        percentage: goalRespondents > 0 ? Math.round((count / goalRespondents) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    const interestsBreakdown = Object.entries(interestCounts)
      .map(([name, count]) => ({
        name: name === 'Other' ? 'Other / Cross-Sector Tech' : name,
        count,
        percentage: interestRespondents > 0 ? Math.round((count / interestRespondents) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    const validOrgEntries = Array.from(orgNormalizedMap.entries())
      .filter(([, data]) => data.totalCount > 0)
      .map(([, data]) => {
        let bestName = '';
        let bestHits = -1;
        for (const [variant, hits] of data.displayCounts.entries()) {
          if (hits > bestHits) {
            bestHits = hits;
            bestName = variant;
          }
        }
        return { name: bestName, count: data.totalCount };
      })
      .filter((entry) => Boolean(this.cleanValue(entry.name)) && entry.name.trim().length > 1)
      .sort((a, b) => b.count - a.count);

    const totalOrganizationsCount = validOrgEntries.length;
    const totalOrganizationAffiliations = validOrgEntries.reduce((sum, entry) => sum + entry.count, 0);
    const topOrganizations = validOrgEntries.slice(0, 30);

    const isStartupStageDimension =
      Boolean(matchedRoleQuestionLabel && matchedRoleQuestionLabel.toLowerCase().includes('stage')) ||
      rolesBreakdown.some((r) =>
        /mvp|idea stage|launched|generating revenue|scaling|pre-seed|seed/i.test(r.role)
      );

    // Custom QA extraction
    const customQAMap: Record<string, string[]> = {};
    questionList.forEach((question) => {
      customQAMap[question.text] = [];
    });

    activeRoster.forEach((attendee) => {
      const answers = attendee.answers || {};
      Object.entries(answers).forEach(([key, value]) => {
        if (key.startsWith('sheba_') || !value) return;
        const matchedQuestion = questionList.find((question) => question.id === key);
        const questionLabel = matchedQuestion ? matchedQuestion.text : key;
        if (!customQAMap[questionLabel]) {
          customQAMap[questionLabel] = [];
        }
        const valueString = Array.isArray(value)
          ? value.map((v) => this.cleanValue(v)).filter(Boolean).join(', ')
          : this.cleanValue(value);

        if (valueString && !customQAMap[questionLabel].includes(valueString)) {
          customQAMap[questionLabel].push(valueString);
        }
      });
    });

    const customQA = Object.entries(customQAMap)
      .filter(([, answers]) => answers.length > 0)
      .map(([question, answers]) => ({
        question,
        sampleAnswers: answers.slice(0, 10),
      }));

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
      rolesBreakdown,
      roleResponseStats: {
        validResponses: roleRespondents,
        unanswered: Math.max(totalRegistered - roleRespondents, 0),
        totalRegistrations: totalRegistered,
        questionLabel: matchedRoleQuestionLabel,
        dimensionType: isStartupStageDimension ? 'startup_stage' : 'participant_role',
      },
      topOrganizations,
      totalOrganizationsCount,
      totalOrganizationAffiliations,
      goalsBreakdown,
      goalResponseStats: {
        validResponses: goalRespondents,
        unanswered: Math.max(totalRegistered - goalRespondents, 0),
        totalRegistrations: totalRegistered,
      },
      interestsBreakdown,
      interestResponseStats: {
        validResponses: interestRespondents,
        unanswered: Math.max(totalRegistered - interestRespondents, 0),
        totalRegistrations: totalRegistered,
      },
      sampleInterests,
      customQA,
    };
  }

  /**
   * Detects explicit registration or attendance integer counts in narrative prose that conflict
   * with canonical metrics (e.g., frozen "247 registrations" or "88 attendees" when live is 246 / 87).
   */
  static findNarrativeCountConflicts(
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
      { label: 'Section 13 (Sponsor & Partner Impact)', text: narrative.partnerImpactSummary },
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

  /**
   * Validates internal statistical invariants across all computed metrics and narrative sections.
   */
  static validateReportConsistency(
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
      | 'aiNarrative'
    >
  ): ReportConsistencyValidation {
    const checks: ReportConsistencyCheck[] = [];
    const warnings: string[] = [];

    // 1. Attendance <= Registrations and rate math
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

    // 2. Unique badge holders vs total badge records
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

    // 3. Registration window timeline reconciliation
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

    // 4. Organization count consistency
    const totalOrgs = report.totalOrganizationsCount ?? (report.topOrganizations?.length || 0);
    const orgsValid = totalOrgs >= (report.topOrganizations?.length || 0);
    checks.push({
      key: 'organization_count_consistency',
      passed: orgsValid,
      message: orgsValid
        ? `Total organizations (${totalOrgs}) aligns with displayed list (${report.topOrganizations?.length || 0}).`
        : `Organization total (${totalOrgs}) is smaller than topOrganizations (${report.topOrganizations?.length || 0}).`,
    });

    // 5. Denominator consistency for roles / goals / interests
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

    // 6. Narrative vs canonical count alignment
    const narrativeConflicts = this.findNarrativeCountConflicts(report.aiNarrative, {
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
}

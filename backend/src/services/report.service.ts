import crypto from 'crypto';
import { query } from '../config/db';
import { UserRole, SponsorReportData } from '../types';
import { EventService } from './event.service';
import { GeminiService } from './gemini.service';
import { CacheService } from './cache.service';

export class ReportService {
  static async getEventReport(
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

    // Only the event organizer or an admin can view the report.
    const isOwner = event.organizerId === userId;
    const isAdmin = userRole?.toLowerCase() === 'admin';

    if (!isOwner && !isAdmin) {
      const err: any = new Error(
        'Forbidden. You are not authorized to view reports for this event.'
      );
      err.statusCode = 403;
      throw err;
    }

    // Check the cache first using canonical event.id
    const cacheKey = `report:${event.id}`;

    if (!forceRefresh) {
      const cached = await CacheService.get<SponsorReportData>(cacheKey);

      if (cached) {
        return cached;
      }
    }

    // 1. Get attendee roster.
    const roster = await EventService.getEventRoster(event.id);

    const checkedIn = roster.filter(
      (attendee) => attendee.status === 'Checked in'
    );

    // 2. Count badges awarded at this event.
    const badgesRes = await query(
      `SELECT badge_code, COUNT(*)::INTEGER AS count
       FROM badge_awards
       WHERE event_id = $1
         AND revoked_at IS NULL
       GROUP BY badge_code`,
      [event.id]
    );

    const badgeCounts: Record<string, number> = {
      attended: 0,
      participant: 0,
      winner: 0,
      speaker: 0,
    };

    for (const badge of badgesRes.rows) {
      badgeCounts[badge.badge_code] = parseInt(badge.count, 10);
    }

    // 3. Registration timeline (strictly active, non-deleted registrations).
    const velocityRes = await query(
      `SELECT
        TO_CHAR(registered_at AT TIME ZONE 'Africa/Addis_Ababa', 'Mon DD') AS reg_date,
        COUNT(*)::INTEGER AS count
       FROM registrations
       WHERE event_id = $1
         AND status = 'registered'
         AND deleted_at IS NULL
       GROUP BY reg_date, DATE_TRUNC('day', registered_at AT TIME ZONE 'Africa/Addis_Ababa')
       ORDER BY DATE_TRUNC('day', registered_at AT TIME ZONE 'Africa/Addis_Ababa') ASC`,
      [event.id]
    );

    const registrationsOverTime = velocityRes.rows.map((row) => ({
      date: row.reg_date,
      count: parseInt(row.count, 10),
    }));

    // 4. Hourly check-in distribution from active, non-voided check-ins (single source of truth).
    const hourlyRes = await query(
      `SELECT
        TO_CHAR(ci.approved_at AT TIME ZONE 'Africa/Addis_Ababa', 'HH12:00 AM') AS checkin_hour,
        DATE_TRUNC('hour', ci.approved_at AT TIME ZONE 'Africa/Addis_Ababa') AS trunc_hour,
        COUNT(*)::INTEGER AS count
       FROM check_ins ci
       JOIN registrations r ON ci.registration_id = r.id
       WHERE ci.event_id = $1
         AND ci.voided_at IS NULL
         AND r.deleted_at IS NULL
         AND r.status = 'registered'
       GROUP BY checkin_hour, trunc_hour
       ORDER BY trunc_hour ASC`,
      [event.id]
    );

    const hourlyCheckIns = hourlyRes.rows.map((row) => ({
      hour: row.checkin_hour,
      count: parseInt(row.count, 10),
    }));

    // 5. Attendance rate.
    const attendanceRate =
      roster.length > 0
        ? parseFloat(
            ((checkedIn.length / roster.length) * 100).toFixed(1)
          )
        : 0;

    // 6. Demographics and impact analysis.
    const roleCounts: Record<string, number> = {};
    const orgCounts: Record<string, number> = {};
    const goalCounts: Record<string, number> = {};
    const interestCounts: Record<string, number> = {};
    const sampleInterests: string[] = [];
    let roleRespondents = 0;
    let goalRespondents = 0;
    let interestRespondents = 0;

    // Prepare custom question lookup.
    const questionList: Array<{
      id: string;
      text: string;
    }> = [];

    if (
      event.customQuestions &&
      Array.isArray(event.customQuestions)
    ) {
      event.customQuestions.forEach((question: any) => {
        const text = (
          question.questionText ||
          question.title ||
          ''
        ).trim();

        if (text) {
          questionList.push({
            id: String(question.id || ''),
            text,
          });
        }
      });
    }

    // Analyze every attendee.
    roster.forEach((attendee) => {
      const answers = attendee.answers || {};

      // -----------------------------
      // ROLE
      // -----------------------------
      let foundRole =
        answers.sheba_role ||
        answers.role ||
        '';

      if (!foundRole) {
        for (const [key, value] of Object.entries(answers)) {
          if (!value) continue;

          const matchedQuestion = questionList.find(
            (question) => question.id === key
          );

          const questionText = (
            matchedQuestion
              ? matchedQuestion.text
              : key
          ).toLowerCase();

          if (
            questionText.includes('best describes you') ||
            questionText.includes('role') ||
            questionText.includes('profession') ||
            questionText.includes('occupation') ||
            questionText.includes('stage')
          ) {
            foundRole = String(value).trim();
            break;
          }
        }
      }

      if (foundRole && String(foundRole).trim()) {
        const cleanedRole = String(foundRole).trim();
        if (cleanedRole.toUpperCase() !== 'N/A') {
          roleRespondents += 1;
        }
        roleCounts[cleanedRole] =
          (roleCounts[cleanedRole] || 0) + 1;
      }

      // -----------------------------
      // ORGANIZATION
      // -----------------------------
      let foundOrg =
        answers.sheba_organization ||
        answers.organization ||
        attendee.organization ||
        '';

      if (!foundOrg) {
        for (const [key, value] of Object.entries(answers)) {
          if (!value) continue;

          const matchedQuestion = questionList.find(
            (question) => question.id === key
          );

          const questionText = (
            matchedQuestion
              ? matchedQuestion.text
              : key
          ).toLowerCase();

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
            foundOrg = String(value).trim();
            break;
          }
        }
      }

      if (foundOrg && String(foundOrg).trim()) {
        const cleanedOrg = String(foundOrg).trim();

        orgCounts[cleanedOrg] =
          (orgCounts[cleanedOrg] || 0) + 1;
      }

      // -----------------------------
      // INTERESTS
      // -----------------------------
      let foundInterests =
        answers.sheba_interests ||
        answers.interests ||
        '';

      if (!foundInterests) {
        for (const [key, value] of Object.entries(answers)) {
          if (!value) continue;

          const matchedQuestion = questionList.find(
            (question) => question.id === key
          );

          const questionText = (
            matchedQuestion
              ? matchedQuestion.text
              : key
          ).toLowerCase();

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
        const interestList = Array.isArray(foundInterests)
          ? foundInterests
          : String(foundInterests).split(/[,;\n]/);

        let hadValidInterest = false;
        interestList.forEach((item: any) => {
          const cleaned = String(item).trim();

          if (cleaned && cleaned.toUpperCase() !== 'N/A') {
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
      // GOALS
      // -----------------------------
      let foundGoals =
        answers.sheba_goals ||
        answers.goals ||
        '';

      if (!foundGoals) {
        for (const [key, value] of Object.entries(answers)) {
          if (!value) continue;

          const matchedQuestion = questionList.find(
            (question) => question.id === key
          );

          const questionText = (
            matchedQuestion
              ? matchedQuestion.text
              : key
          ).toLowerCase();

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
        const goalList = Array.isArray(foundGoals)
          ? foundGoals
          : String(foundGoals).split(/[,;\n]/);

        let hadValidGoal = false;
        goalList.forEach((item: any) => {
          const cleaned = String(item).trim();

          if (cleaned && cleaned.toUpperCase() !== 'N/A') {
            hadValidGoal = true;
            goalCounts[cleaned] =
              (goalCounts[cleaned] || 0) + 1;
          }
        });
        if (hadValidGoal) {
          goalRespondents += 1;
        }
      }
    });

    // 7. Calculate role percentages among role respondents (sorted descending).
    const rolesBreakdown = Object.entries(roleCounts)
      .filter(([role]) => role && role.toUpperCase() !== 'N/A')
      .map(([role, count]) => ({
        role,
        count,
        percentage:
          roleRespondents > 0
            ? Math.round((count / roleRespondents) * 100)
            : 0,
      }))
      .sort((a, b) => b.count - a.count);

    // 8. Calculate goal percentages among goal respondents (sorted descending).
    const goalsBreakdown = Object.entries(goalCounts)
      .filter(([goal]) => goal && goal.toUpperCase() !== 'N/A')
      .map(([goal, count]) => ({
        goal,
        count,
        percentage:
          goalRespondents > 0
            ? Math.round((count / goalRespondents) * 100)
            : 0,
      }))
      .sort((a, b) => b.count - a.count);

    // 8b. Calculate interests & sector percentages among interest respondents (sorted descending).
    const interestsBreakdown = Object.entries(interestCounts)
      .filter(([name]) => name && name.toUpperCase() !== 'N/A')
      .map(([name, count]) => ({
        name: name === 'Other' ? 'Other / Cross-Sector Tech' : name,
        count,
        percentage:
          interestRespondents > 0
            ? Math.round((count / interestRespondents) * 100)
            : 0,
      }))
      .sort((a, b) => b.count - a.count);

    // 9. Rank organizations by attendee count (clean invalid names, preserve true total count).
    const validOrgEntries = Object.entries(orgCounts)
      .filter(([name]) => name && name.trim().length > 1 && !['n/a', 'none', 'na', 'nil', '-', 'unknown'].includes(name.trim().toLowerCase()))
      .map(([name, count]) => ({
        name,
        count,
      }))
      .sort((a, b) => b.count - a.count);

    const totalOrganizationsCount = validOrgEntries.length;
    const topOrganizations = validOrgEntries.slice(0, 30);

    // 10. Extract custom question responses.
    const customQAMap: Record<string, string[]> = {};

    if (
      event.customQuestions &&
      Array.isArray(event.customQuestions)
    ) {
      event.customQuestions.forEach((question: any) => {
        const text =
          question.questionText ||
          question.title ||
          '';

        if (text) {
          customQAMap[text] = [];
        }
      });
    }

    questionList.forEach((question) => {
      customQAMap[question.text] = [];
    });

    roster.forEach((attendee) => {
      const answers = attendee.answers || {};

      Object.entries(answers).forEach(([key, value]) => {
        if (key.startsWith('sheba_') || !value) {
          return;
        }

        const matchedQuestion = questionList.find(
          (question) => question.id === key
        );

        const questionLabel = matchedQuestion
          ? matchedQuestion.text
          : key;

        if (!customQAMap[questionLabel]) {
          customQAMap[questionLabel] = [];
        }

        const valueString = Array.isArray(value)
          ? value.join(', ')
          : String(value).trim();

        if (
          valueString &&
          !customQAMap[questionLabel].includes(valueString)
        ) {
          customQAMap[questionLabel].push(valueString);
        }
      });
    });

    const customQA = Object.entries(customQAMap)
      .filter(([_, answers]) => answers.length > 0)
      .map(([question, answers]) => ({
        question,
        sampleAnswers: answers.slice(0, 10),
      }));

    // Compute deterministic fingerprint of all verified report metrics for staleness detection
    const metricsHash = crypto
      .createHash('sha256')
      .update(
        JSON.stringify({
          totalRegistered: roster.length,
          totalAttended: checkedIn.length,
          attendanceRate,
          badgeCounts,
          rolesBreakdown,
          topOrganizations,
          totalOrganizationsCount,
          goalsBreakdown,
          interestsBreakdown,
          customQA,
        })
      )
      .digest('hex')
      .slice(0, 16);

    // 11. Check if organizer has saved a customized report in event_reports
    let finalNarrative: any = null;
    let isCustomized = false;
    let customNotes = '';
    let customSections: SponsorReportData['customSections'] = [];
    let reportUpdatedAt = '';
    let isNarrativeStale = false;
    let narrativeSource: 'ai' | 'deterministic' | 'organizer_edited' = 'deterministic';

    if (!forceRefresh) {
      try {
        // Ensure custom_sections column exists in event_reports
        await query(
          `ALTER TABLE event_reports ADD COLUMN IF NOT EXISTS custom_sections JSONB DEFAULT '[]'::jsonb`
        ).catch(() => {});

        const savedRes = await query(
          `SELECT ai_narrative, custom_notes, custom_sections, updated_at FROM event_reports WHERE event_id = $1`,
          [event.id]
        );
        if (savedRes.rowCount && savedRes.rowCount > 0) {
          const savedRow = savedRes.rows[0];
          finalNarrative = typeof savedRow.ai_narrative === 'string'
            ? JSON.parse(savedRow.ai_narrative)
            : savedRow.ai_narrative;
          isCustomized = true;
          narrativeSource = 'organizer_edited';
          customNotes = savedRow.custom_notes || '';
          if (savedRow.custom_sections) {
            customSections = typeof savedRow.custom_sections === 'string'
              ? JSON.parse(savedRow.custom_sections)
              : savedRow.custom_sections;
          } else if (finalNarrative && Array.isArray(finalNarrative.customSections)) {
            customSections = finalNarrative.customSections;
          }
          const savedMetricsHash = finalNarrative?._meta?.metricsHash;
          isNarrativeStale = Boolean(savedMetricsHash && savedMetricsHash !== metricsHash);
          reportUpdatedAt = savedRow.updated_at ? new Date(savedRow.updated_at).toISOString() : '';
        }
      } catch (dbErr) {
        console.warn('Error reading saved event report:', dbErr);
      }
    }

    if (!finalNarrative) {
      finalNarrative = await GeminiService.generateReportNarrative(
        {
          title: event.title,
          description: event.description,
          type: event.type,
          date: event.date,
          location: event.location,
          venueName: event.venueName,
          organizerName: event.organizerName,
        },
        {
          totalRegistered: roster.length,
          totalAttended: checkedIn.length,
          attendanceRate,
          badgeDistribution: {
            attended: badgeCounts.attended,
            participant: badgeCounts.participant,
            winner: badgeCounts.winner,
            speaker: badgeCounts.speaker,
          },
          rolesBreakdown,
          topOrganizations,
          totalOrganizationsCount,
          goalsBreakdown,
          sampleInterests,
          hourlyCheckIns,
          customQA,
        }
      );
      narrativeSource = finalNarrative?._meta?.source === 'ai' ? 'ai' : 'deterministic';
      finalNarrative._meta = {
        ...(finalNarrative._meta || {}),
        source: narrativeSource,
        metricsHash,
        generatedAt: new Date().toISOString(),
      };
    }

    // 12. Build the complete report.
    const reportData: SponsorReportData = {
      eventId: event.id,
      eventTitle: event.title,
      eventDescription: event.description,
      eventType: event.type,
      eventDate: event.date,
      eventLocation: event.location,
      organizerName: event.organizerName,
      customQuestions: event.customQuestions || [],
      totalRegistered: roster.length,
      totalAttended: checkedIn.length,
      attendanceRate,
      badgeDistribution: {
        attended: badgeCounts.attended,
        participant: badgeCounts.participant,
        winner: badgeCounts.winner,
        speaker: badgeCounts.speaker,
      },
      registrationsOverTime,
      hourlyCheckIns,
      attendees: roster,
      rolesBreakdown,
      topOrganizations,
      totalOrganizationsCount,
      goalsBreakdown,
      interestsBreakdown,
      sampleInterests: interestsBreakdown.map((i) => i.name),
      aiNarrative: finalNarrative,
      customNotes,
      customSections,
      isCustomized,
      isNarrativeStale,
      narrativeSource,
      metricsHash,
      updatedAt: reportUpdatedAt || undefined,
    };

    // Cache the generated report for 10 minutes (600s) under canonical event.id and requested eventId
    await CacheService.set(`report:${event.id}`, reportData, 600);
    if (eventId !== event.id) {
      await CacheService.set(`report:${eventId}`, reportData, 600);
    }

    return reportData;
  }

  // CSV export for raw attendee data.
  static async exportEventReportCsv(
    eventId: string,
    userId?: string,
    userRole?: UserRole
  ): Promise<{
    filename: string;
    csvContent: string;
  }> {
    const report = await this.getEventReport(
      eventId,
      userId,
      userRole
    );

    const escapeCsv = (value: any) => {
      if (value === null || value === undefined) {
        return '""';
      }

      const clean = String(value).replace(/"/g, '""');

      return `"${clean}"`;
    };

    const headers = [
      'Attendee Name',
      'Email',
      'Registration Date',
      'Status',
      'Check-in Time',
      'Badges Awarded',
      'Role',
      'Organization',
    ];

    const rows = (report.attendees || []).map((attendee) => {
      const answers = attendee.answers || {};

      return [
        escapeCsv(attendee.name),
        escapeCsv(attendee.email),
        escapeCsv(attendee.registrationDate),
        escapeCsv(attendee.status),
        escapeCsv(attendee.checkInTime || '—'),
        escapeCsv(attendee.badges?.join('; ') || '—'),
        escapeCsv(
          answers.sheba_role ||
            answers.role ||
            '—'
        ),
        escapeCsv(
          attendee.organization ||
            answers.sheba_organization ||
            answers.organization ||
            '—'
        ),
      ].join(',');
    });

    const csvContent = [
      headers.join(','),
      ...rows,
    ].join('\n');

    const safeTitle = report.eventTitle
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .toLowerCase();

    const filename =
      `sheba_sponsor_report_${safeTitle}_` +
      `${new Date().toISOString().slice(0, 10)}.csv`;

    return {
      filename,
      csvContent,
    };
  }

  // Update report narrative & custom notes by organizer
  static async updateEventReport(
    eventId: string,
    data: {
      aiNarrative?: Partial<SponsorReportData['aiNarrative']>;
      customNotes?: string;
      customSections?: SponsorReportData['customSections'];
    },
    userId?: string,
    userRole?: UserRole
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
      const err: any = new Error('Forbidden. You are not authorized to edit this report.');
      err.statusCode = 403;
      throw err;
    }

    // Ensure custom_sections column exists in event_reports
    await query(
      `ALTER TABLE event_reports ADD COLUMN IF NOT EXISTS custom_sections JSONB DEFAULT '[]'::jsonb`
    ).catch(() => {});

    // Get current baseline report
    const currentReport = await this.getEventReport(eventId, userId, userRole, false);

    const mergedNarrative: any = {
      ...(currentReport.aiNarrative || {}),
      ...(data.aiNarrative || {}),
      _meta: {
        source: 'organizer_edited',
        metricsHash: currentReport.metricsHash,
        generatedAt: new Date().toISOString(),
      },
    };

    const notesToSave = data.customNotes !== undefined ? data.customNotes : (currentReport.customNotes || '');
    const sectionsToSave = data.customSections !== undefined ? data.customSections : (currentReport.customSections || []);

    if (sectionsToSave) {
      (mergedNarrative as any).customSections = sectionsToSave;
    }

    await query(
      `INSERT INTO event_reports (event_id, ai_narrative, custom_notes, custom_sections, updated_by, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       ON CONFLICT (event_id)
       DO UPDATE SET
         ai_narrative = EXCLUDED.ai_narrative,
         custom_notes = EXCLUDED.custom_notes,
         custom_sections = EXCLUDED.custom_sections,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()`,
      [event.id, JSON.stringify(mergedNarrative), notesToSave, JSON.stringify(sectionsToSave), userId]
    );

    // Invalidate cache
    await CacheService.delPattern(`report:${event.id}*`);
    await CacheService.delPattern(`report:${eventId}*`);
    await CacheService.delPattern('*http:*/api/reports*');

    return this.getEventReport(eventId, userId, userRole, false);
  }

  // Reset report to fresh AI draft
  static async resetEventReport(
    eventId: string,
    userId?: string,
    userRole?: UserRole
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
      const err: any = new Error('Forbidden. You are not authorized to reset this report.');
      err.statusCode = 403;
      throw err;
    }

    await query(`DELETE FROM event_reports WHERE event_id = $1`, [event.id]);

    await CacheService.delPattern(`report:${event.id}*`);
    await CacheService.delPattern(`report:${eventId}*`);
    await CacheService.delPattern('*http:*/api/reports*');

    return this.getEventReport(eventId, userId, userRole, true);
  }
}

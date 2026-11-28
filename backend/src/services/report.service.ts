import crypto from 'crypto';
import { query } from '../config/db';
import { UserRole, SponsorReportData } from '../types';
import { EventService } from './event.service';
import { GeminiService } from './gemini.service';
import { CacheService } from './cache.service';
import { ReportMetricsAggregator } from './reportMetrics';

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
    const cacheKey = `report:v2:${event.id}`;

    if (!forceRefresh) {
      const cached = await CacheService.get<SponsorReportData>(cacheKey);

      if (cached) {
        return cached;
      }
    }

    // 1. Canonical attendee roster (single source of truth; exclude rejected applications from event impact counts).
    const fullRoster = await EventService.getEventRoster(event.id);
    const activeRoster = fullRoster.filter((attendee) => attendee.approvalStatus !== 'rejected');

    // 2. Count badge records by type AND unique attendees holding at least one active badge.
    const badgesRes = await query(
      `SELECT badge_code, COUNT(*)::INTEGER AS count
       FROM badge_awards
       WHERE event_id = $1
         AND revoked_at IS NULL
       GROUP BY badge_code`,
      [event.id]
    );

    const uniqueBadgeHoldersRes = await query(
      `SELECT COUNT(DISTINCT ba.user_id)::INTEGER AS unique_holders
       FROM badge_awards ba
       JOIN registrations r
         ON r.event_id = ba.event_id
        AND r.user_id = ba.user_id
        AND r.status = 'registered'
        AND r.deleted_at IS NULL
        AND COALESCE(r.approval_status, 'approved') <> 'rejected'
       WHERE ba.event_id = $1
         AND ba.revoked_at IS NULL`,
      [event.id]
    );

    const badgeCounts = {
      attended: 0,
      participant: 0,
      winner: 0,
      speaker: 0,
    };

    for (const badge of badgesRes.rows) {
      if (badge.badge_code in badgeCounts) {
        (badgeCounts as Record<string, number>)[badge.badge_code] = parseInt(badge.count, 10);
      }
    }
    const uniqueBadgeHolders = parseInt(
      uniqueBadgeHoldersRes.rows[0]?.unique_holders || '0',
      10
    );

    // 3. Check-in records total & hourly distribution from active, non-voided check-ins.
    const checkinStatsRes = await query(
      `SELECT COUNT(*)::INTEGER AS total_checkin_records
       FROM check_ins ci
       JOIN registrations r ON ci.registration_id = r.id
       WHERE ci.event_id = $1
         AND ci.voided_at IS NULL
         AND r.deleted_at IS NULL
         AND r.status = 'registered'
         AND COALESCE(r.approval_status, 'approved') <> 'rejected'`,
      [event.id]
    );
    const totalCheckInRecords = parseInt(
      checkinStatsRes.rows[0]?.total_checkin_records || '0',
      10
    );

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
         AND COALESCE(r.approval_status, 'approved') <> 'rejected'
       GROUP BY checkin_hour, trunc_hour
       ORDER BY trunc_hour ASC`,
      [event.id]
    );

    const hourlyCheckIns = hourlyRes.rows.map((row) => ({
      hour: row.checkin_hour,
      count: parseInt(row.count, 10),
    }));

    // 4. Centralized canonical aggregation across all dimensions & denominators.
    const canonical = ReportMetricsAggregator.aggregate({
      eventDate: event.rawDate || event.date,
      roster: activeRoster,
      badgeCounts,
      uniqueBadgeHolders,
      totalCheckInRecords,
      hourlyCheckIns,
      customQuestions: event.customQuestions || [],
    });

    // 4b. Fetch real platform sponsor/exhibitor records linked to this event (if any exist).
    let sponsorsAndExhibitors: NonNullable<SponsorReportData['sponsorsAndExhibitors']> = [];
    try {
      const vendorsRes = await query(
        `SELECT business_name, category, source, status, is_paid, total_organizer_amount
         FROM event_vendors
         WHERE event_id = $1
           AND deleted_at IS NULL
           AND status IN ('confirmed', 'accepted_awaiting_payment', 'pending')
         ORDER BY CASE WHEN status = 'confirmed' THEN 0 ELSE 1 END, created_at ASC`,
        [event.id]
      );
      sponsorsAndExhibitors = vendorsRes.rows.map((v: any) => ({
        businessName: v.business_name,
        category: v.category || undefined,
        source: v.source || 'applied',
        status: v.status || 'pending',
        isPaid: Boolean(v.is_paid),
        amount: parseFloat(v.total_organizer_amount || '0'),
        currency: event.currency || 'ETB',
      }));
    } catch (vendorErr) {
      console.warn('Could not load event sponsor/exhibitor records:', vendorErr);
    }

    const eventContextForAI = {
      title: event.title,
      description: event.description,
      type: event.type,
      date: event.date,
      location: event.location,
      venueName: event.venueName,
      organizerName: event.organizerName,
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
      goalsBreakdown: canonical.goalsBreakdown,
      goalResponseStats: canonical.goalResponseStats,
      sampleInterests: canonical.sampleInterests,
      interestResponseStats: canonical.interestResponseStats,
      hourlyCheckIns: canonical.hourlyCheckIns,
      customQA: canonical.customQA,
      sponsorsAndExhibitors,
    };

    // Compute deterministic fingerprint of all verified report metrics for staleness detection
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
          customQA: canonical.customQA,
          sponsorsAndExhibitors,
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
          const savedNarrative = typeof savedRow.ai_narrative === 'string'
            ? JSON.parse(savedRow.ai_narrative)
            : savedRow.ai_narrative;
          isCustomized = true;
          narrativeSource = 'organizer_edited';
          customNotes = savedRow.custom_notes || '';
          if (savedRow.custom_sections) {
            customSections = typeof savedRow.custom_sections === 'string'
              ? JSON.parse(savedRow.custom_sections)
              : savedRow.custom_sections;
          } else if (savedNarrative && Array.isArray(savedNarrative.customSections)) {
            customSections = savedNarrative.customSections;
          }
          const savedMetricsHash = savedNarrative?._meta?.metricsHash;
          const narrativeConflicts = ReportMetricsAggregator.findNarrativeCountConflicts(
            savedNarrative,
            canonical
          );
          isNarrativeStale = Boolean(!savedMetricsHash || savedMetricsHash !== metricsHash);

          // Automatically heal any saved sections whose embedded numbers/quotes conflict with live verified telemetry
          if (isNarrativeStale || narrativeConflicts.length > 0) {
            const freshDeterministic = GeminiService.buildDeterministicNarrative(
              eventContextForAI,
              metricsForAI
            );
            finalNarrative = {
              ...GeminiService.verifyAndGroundNarrative(
                savedNarrative,
                freshDeterministic,
                metricsForAI
              ),
              _meta: {
                ...(savedNarrative?._meta || {}),
                source: 'organizer_edited',
              },
            };
          } else {
            finalNarrative = savedNarrative;
          }

          reportUpdatedAt = savedRow.updated_at ? new Date(savedRow.updated_at).toISOString() : '';
        }
      } catch (dbErr) {
        console.warn('Error reading saved event report:', dbErr);
      }
    }

    if (!finalNarrative) {
      finalNarrative = await GeminiService.generateReportNarrative(eventContextForAI, metricsForAI);
      narrativeSource = finalNarrative?._meta?.source === 'ai' ? 'ai' : 'deterministic';
      finalNarrative._meta = {
        ...(finalNarrative._meta || {}),
        source: narrativeSource,
        metricsHash,
        generatedAt: new Date().toISOString(),
      };
    }

    const consistencyValidation = ReportMetricsAggregator.validateReportConsistency({
      ...canonical,
      aiNarrative: finalNarrative,
    });

    // 12. Build the complete report from canonical metrics.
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

    // Cache the generated report for 10 minutes (600s) under canonical event.id and requested eventId
    await CacheService.set(`report:v2:${event.id}`, reportData, 600);
    if (eventId !== event.id) {
      await CacheService.set(`report:v2:${eventId}`, reportData, 600);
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

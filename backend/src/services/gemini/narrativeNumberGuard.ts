import { ReportMetricsForAI, sanitizePII } from './geminiTypes';

export interface NarrativeGuards {
  hasConflictingNumbers: (text?: string) => boolean;
  pickGroundedText: (aiText: string | undefined, fallbackText: string, hasData: boolean) => string;
  dedupeParagraphs: (text?: string) => string;
}

export function createNarrativeGuards(metrics: ReportMetricsForAI): NarrativeGuards {
  const allowedPercents = new Set<number>([
    metrics.attendanceRate,
    Math.round(metrics.attendanceRate),
    metrics.registrationWindowStats?.final72HoursRateOfTotal ?? metrics.attendanceRate,
    metrics.registrationWindowStats?.final72HoursRateOfPreEvent ?? metrics.attendanceRate,
    ...(metrics.rolesBreakdown || []).map((r) => r.percentage),
    ...(metrics.goalsBreakdown || []).map((g) => g.percentage),
  ]);

  const hasUnverifiedPercentage = (text?: string): boolean => {
    if (!text) return false;
    const matches = text.match(/(\d+(?:\.\d+)?)\s*%/g) || [];
    for (const m of matches) {
      const val = parseFloat(m.replace('%', '').trim());
      if (!isNaN(val) && !allowedPercents.has(val) && !allowedPercents.has(Math.round(val))) {
        return true;
      }
    }
    return false;
  };

  const badgeTotal =
    metrics.totalBadgeRecords ??
    ((metrics.badgeDistribution?.attended || 0) +
      (metrics.badgeDistribution?.participant || 0) +
      (metrics.badgeDistribution?.winner || 0) +
      (metrics.badgeDistribution?.speaker || 0));

  const allowedRegCounts = new Set<number>([
    metrics.totalRegistered,
    metrics.registrationWindowStats?.preEventCount ?? metrics.totalRegistered,
    metrics.roleResponseStats?.validResponses ?? metrics.totalRegistered,
    metrics.goalResponseStats?.validResponses ?? metrics.totalRegistered,
    metrics.interestResponseStats?.validResponses ?? metrics.totalRegistered,
  ]);

  const allowedAttCounts = new Set<number>([
    metrics.totalAttended,
    metrics.uniqueBadgeHolders ?? metrics.totalAttended,
    metrics.totalCheckInRecords ?? metrics.totalAttended,
  ]);

  const regCountRegex =
    /\b(\d+)\s+(?:registered\s+participant\(s\)|registered\s+participants|registered\s+candidates|registrations?|registrants?)\b/gi;
  const attCountRegex =
    /\b(\d+)\s+(?:verified\s+(?:in-person\s+)?attendee\(s\)|verified\s+(?:in-person\s+)?attendees?|checked-in\s+attendees?|verified\s+participants?|unique\s+badge\s+holders?|unique\s+attendees?)\b/gi;

  const hasConflictingNumbers = (text?: string): boolean => {
    if (!text) return false;
    if (hasUnverifiedPercentage(text)) return true;

    let m: RegExpExecArray | null;
    regCountRegex.lastIndex = 0;
    while ((m = regCountRegex.exec(text)) !== null) {
      const num = parseInt(m[1], 10);
      if (!isNaN(num) && !allowedRegCounts.has(num)) return true;
    }

    attCountRegex.lastIndex = 0;
    while ((m = attCountRegex.exec(text)) !== null) {
      const num = parseInt(m[1], 10);
      if (!isNaN(num) && (!allowedAttCounts.has(num) || (badgeTotal > metrics.totalAttended && num === badgeTotal))) {
        return true;
      }
    }

    return false;
  };

  const dedupeParagraphs = (text?: string): string => {
    if (!text) return '';
    const seen = new Set<string>();
    const out: string[] = [];
    for (const p of text.split(/\n{2,}/)) {
      const trimmed = sanitizePII(p.trim());
      if (!trimmed) continue;
      const norm = trimmed.toLowerCase().replace(/\s+/g, ' ');
      if (!seen.has(norm)) {
        seen.add(norm);
        out.push(trimmed);
      }
    }
    return out.join('\n\n');
  };

  const pickGroundedText = (aiText: string | undefined, fallbackText: string, hasData: boolean): string => {
    if (!hasData) return fallbackText;
    const trimmed = sanitizePII(aiText || '');
    if (!trimmed || hasConflictingNumbers(trimmed)) return fallbackText;
    return trimmed;
  };

  return { hasConflictingNumbers, pickGroundedText, dedupeParagraphs };
}

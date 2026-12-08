import { query } from '../../config/db';

export function parseDealStatus(rawStatus: string, sponsorNotes?: string | null): string {
  if (sponsorNotes && typeof sponsorNotes === 'string') {
    const match = sponsorNotes.match(/\[STATUS:(DEAL_ACCEPTED|REJECTED|WITHDRAWN)\]/);
    if (match) {
      return match[1];
    }
  }
  return rawStatus;
}

export function isAttendeeSharingAllowed(deal: {
  allow_attendee_sharing?: boolean;
  sponsor_notes?: string | null;
}): boolean {
  return Boolean(
    deal.allow_attendee_sharing === true ||
      (deal.sponsor_notes && deal.sponsor_notes.includes('[SHARING:TRUE]'))
  );
}

export function formatDeliverableRow(row: any): any {
  return {
    id: row.id,
    dealId: row.deal_id,
    sponsorId: row.sponsor_id,
    companyName: row.company_name,
    website: row.website,
    tagline: row.tagline,
    primaryColor: row.primary_color,
    secondaryColor: row.secondary_color,
    mediaKitUrl: row.media_kit_url,
    bio: row.bio,
    boothPreference: row.booth_preference,
    avRequirements: row.av_requirements,
    ticketVouchersNeeded: row.ticket_vouchers_needed,
    repName: row.rep_name,
    repTitle: row.rep_title,
    repPhone: row.rep_phone,
    repEmail: row.rep_email,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function ensureQuestionnaireTables(): Promise<void> {
  try {
    await query(`
      CREATE TABLE IF NOT EXISTS sponsor_questionnaires (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        deal_id UUID NOT NULL,
        sponsor_id UUID NOT NULL,
        version_number INT NOT NULL DEFAULT 1,
        title VARCHAR(255) DEFAULT 'Attendee Engagement Questionnaire',
        questions JSONB NOT NULL DEFAULT '[]'::jsonb,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS sponsor_attendee_responses (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        deal_id UUID NOT NULL,
        sponsor_id UUID NOT NULL,
        attendee_id UUID NOT NULL,
        questionnaire_id UUID,
        version_number INT NOT NULL DEFAULT 1,
        questions_snapshot JSONB NOT NULL DEFAULT '[]'::jsonb,
        answers JSONB NOT NULL DEFAULT '{}'::jsonb,
        status VARCHAR(50) NOT NULL DEFAULT 'COMPLETED',
        recorded_by UUID,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
  } catch (err: any) {
    // Graceful fallback
  }
}

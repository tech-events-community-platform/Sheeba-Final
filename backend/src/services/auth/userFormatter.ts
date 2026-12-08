import { query } from '../../config/db';

export function formatUserResponse(user: any, stats?: any) {
  const isOrganizer = Boolean(user.is_organizer || user.role?.toLowerCase() === 'organizer');
  const isSponsor = user.role?.toLowerCase() === 'sponsor';
  const organizerApprovalStatus =
    user.organizer_approval_status && user.organizer_approval_status !== 'none'
      ? user.organizer_approval_status
      : user.role?.toLowerCase() === 'organizer'
      ? user.approval_status || 'pending'
      : 'none';

  const isExhibitor = Boolean(user.is_exhibitor || user.role?.toLowerCase() === 'exhibitor');
  const hasExhibitorApplications = Boolean(
    user.has_exhibitor_applications || user.role?.toLowerCase() === 'exhibitor'
  );

  const roles = [
    'ATTENDEE',
    ...(isOrganizer ? ['ORGANIZER'] : []),
    ...(user.role?.toLowerCase() === 'admin' ? ['ADMIN'] : []),
    ...(isSponsor ? ['SPONSOR'] : []),
    ...(isExhibitor || hasExhibitorApplications ? ['EXHIBITOR'] : []),
  ];

  const rawAvatar = user.avatar_url && !user.avatar_url.includes('ui-avatars.com') ? user.avatar_url : undefined;
  const finalOrgLogo = user.organization_logo || (isOrganizer ? rawAvatar : undefined);

  return {
    id: user.id,
    name: user.full_name,
    email: user.email,
    role: (user.role || 'attendee').toUpperCase(),
    avatarUrl:
      user.avatar_url ||
      finalOrgLogo ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(user.company_name || user.full_name)}&background=63474D&color=fff`,
    memberSince: user.member_since || 'August 2026',
    visibility: user.visibility || 'public',
    organization: user.organization || user.company_name || undefined,
    companyName: user.company_name || user.organization || undefined,
    industryCategory: user.industry_category || undefined,
    companyWebsite: user.company_website || undefined,
    companyPhone: user.company_phone || user.phone || undefined,
    phone: user.phone || user.company_phone || undefined,
    bio: user.bio || user.organizer_bio || undefined,
    isActive: user.is_active !== false,
    approvalStatus: user.approval_status || (user.role?.toLowerCase() === 'organizer' ? 'pending' : 'approved'),
    isOrganizer,
    organizerApprovalStatus,
    isExhibitor,
    hasExhibitorApplications,
    hasActiveScannerEvents: Boolean(user.has_active_scanner_events),
    mustChangePassword: Boolean(user.must_change_password),
    applicantType: user.applicant_type || undefined,
    organizationType: user.organization_type || undefined,
    applicantPosition: user.applicant_position || undefined,
    organizationDescription: user.organization_description || undefined,
    organizationWebsite: user.organization_website || undefined,
    organizationLogo: finalOrgLogo,
    personalIntroduction: user.bio || user.organizer_bio || undefined,
    organizerSocials: user.organizer_socials
      ? typeof user.organizer_socials === 'string'
        ? JSON.parse(user.organizer_socials)
        : user.organizer_socials
      : user.socials || undefined,
    organizerRejectionReason: user.organizer_rejection_reason || undefined,
    organizerInfoRequestedNotes: user.organizer_info_requested_notes || undefined,
    organizerAppliedAt: user.organizer_applied_at || undefined,
    hasPassword: user.has_password !== undefined ? Boolean(user.has_password) : Boolean(user.password_hash),
    sponsorPreferences: user.sponsor_preferences || undefined,
    roles,
    stats: stats || {
      meetupsCount: 0,
      workshopsCount: 0,
      hackathonsCount: 0,
      totalEventsAttended: 0,
    },
  };
}

export async function computeUserStats(userId: string) {
  const statsRes = await query(
    `SELECT 
      COUNT(CASE WHEN e.event_type = 'meetup' THEN 1 END) as meetups_count,
      COUNT(CASE WHEN e.event_type = 'workshop' THEN 1 END) as workshops_count,
      COUNT(CASE WHEN e.event_type = 'hackathon' THEN 1 END) as hackathons_count,
      COUNT(t.id) as total_attended
     FROM tickets t
     JOIN events e ON t.event_id = e.id
     WHERE t.user_id = $1 AND t.status = 'CHECKED_IN'`,
    [userId]
  );

  const row = statsRes.rows[0] || {};
  return {
    meetupsCount: parseInt(row.meetups_count || '0', 10),
    workshopsCount: parseInt(row.workshops_count || '0', 10),
    hackathonsCount: parseInt(row.hackathons_count || '0', 10),
    totalEventsAttended: parseInt(row.total_attended || '0', 10),
  };
}

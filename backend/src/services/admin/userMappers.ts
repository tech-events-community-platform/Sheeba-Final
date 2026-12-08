export const mapAttendee = (u: any) => ({
  id: u.id,
  name: u.full_name,
  email: u.email,
  phone: u.phone,
  role: 'ATTENDEE',
  eventsRegistered: u.events_registered || 0,
  eventsAttended: u.events_attended || 0,
  status: u.is_active ? 'Active' : 'Inactive',
  approvalStatus: u.approval_status || 'approved',
  registeredAt: u.created_at,
});

export const mapOrganizer = (o: any) => {
  const effApproval =
    o.organizer_approval_status && o.organizer_approval_status !== 'none'
      ? o.organizer_approval_status
      : o.approval_status || 'pending';

  const isIndividual =
    (o.applicant_type || '').toLowerCase().includes('individual') || (!o.applicant_type && !o.organization);
  const applicantType = isIndividual ? 'Individual Organizer' : 'Organization / Institution';

  return {
    id: o.id,
    name: o.full_name,
    email: o.email,
    phone: o.phone || '',
    applicantType,
    organization: o.organization || o.full_name,
    organizationType: o.organization_type || '',
    applicantPosition: o.applicant_position || '',
    organizationDescription: o.organization_description || o.organizer_bio || '',
    organizationWebsite: o.organization_website || '',
    organizationLogo: o.organization_logo || '',
    personalIntroduction: o.bio || o.organizer_bio || '',
    bio: o.bio || o.organizer_bio || '',
    eventsCount: o.events_count || 0,
    totalCheckIns: o.total_check_ins || 0,
    status:
      effApproval === 'pending'
        ? 'Pending Approval'
        : effApproval === 'more_info_needed'
        ? 'More Info Needed'
        : effApproval === 'approved'
        ? 'Active'
        : 'Rejected',
    approvalStatus: effApproval,
    isActive: effApproval === 'approved',
    rejectionReason: o.organizer_rejection_reason || '',
    infoRequestedNotes: o.organizer_info_requested_notes || '',
    appliedAt: o.organizer_applied_at || o.created_at,
    registeredAt: o.created_at,
  };
};

export const mapSponsor = (s: any) => ({
  id: s.id,
  name: s.full_name,
  email: s.email,
  companyName: s.company_name || s.organization || 'Corporate Partner',
  industryCategory: s.industry_category || 'Technology',
  phone: s.company_phone || s.phone || '',
  companyPhone: s.company_phone || s.phone || '',
  website: s.company_website || '',
  companyWebsite: s.company_website || '',
  bio: s.bio || '',
  avatarUrl: s.avatar_url || '',
  sponsorPreferences: s.sponsor_preferences || {},
  status:
    s.approval_status === 'pending'
      ? 'Pending Approval'
      : s.approval_status === 'approved'
      ? 'Active'
      : 'Rejected',
  approvalStatus: s.approval_status,
  isActive: s.approval_status === 'approved',
  registeredAt: s.created_at,
});

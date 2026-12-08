export const ACCOUNT_ORGANIZATION_TYPES = [
  'University / Educational Institution',
  'Company / Business',
  'Community / Student Club',
  'NGO',
  'Other',
];

export function getAccountRoleCopy(isSponsor: boolean, isAdmin: boolean) {
  return {
    roleTitle: isSponsor
      ? 'Sponsor Workspace Settings'
      : isAdmin
      ? 'Administrator System Settings'
      : 'Organizer Account Settings',
    roleSubtitle: isSponsor
      ? 'Manage your corporate sponsor profile, company representative, and preferences.'
      : isAdmin
      ? 'Manage your administrative identity, supervisory profile, and platform controls.'
      : 'Manage your organizer community profile, socials, and account.',
    profileSectionTitle: isSponsor
      ? 'Corporate Sponsor Profile'
      : isAdmin
      ? 'Administrator Profile Information'
      : 'Organizer Profile Information',
    profileSectionSubtitle: isSponsor
      ? 'Your company name and official website appear to event organizers on sponsorship deals.'
      : isAdmin
      ? 'Your supervisory credentials and governance identity on the Sheeba platform.'
      : 'Your name, community organization, and social channels appear on public event pages.',
    orgLabel: isSponsor
      ? 'Company / Enterprise Name'
      : isAdmin
      ? 'Administrative Department / Unit'
      : 'Organization / Community Name',
    orgPlaceholder: isSponsor
      ? 'e.g. Telebirr, Safaricom, Chapa'
      : isAdmin
      ? 'e.g. Sheeba Executive Platform Administration'
      : 'e.g. GDG Addis, ALX Tech Community',
    socialsSubtitle: isSponsor
      ? 'Provide your brand official social channels (LinkedIn, X, Telegram) for event listings.'
      : isAdmin
      ? 'Official administrative and platform communication links.'
      : 'Provide your community social links. These will appear beside your organizer name below event posters on public registration pages.',
  };
}

export function buildAccountProfilePayload(params: {
  isOrgUser: boolean;
  isIndividual: boolean;
  name: string;
  organization: string;
  applicantType: 'Organization / Institution' | 'Individual Organizer';
  organizationType: string;
  applicantPosition: string;
  phone: string;
  bio: string;
  organizationWebsite: string;
  organizationLogo: string;
  socialsData: { telegram: string; x: string; tiktok: string; youtube: string };
}) {
  const {
    isOrgUser,
    isIndividual,
    name,
    organization,
    applicantType,
    organizationType,
    applicantPosition,
    phone,
    bio,
    organizationWebsite,
    organizationLogo,
    socialsData,
  } = params;

  const cleanLogo = organizationLogo && organizationLogo.trim() ? organizationLogo.trim() : null;
  const payload: any = {
    name: name.trim() || undefined,
    full_name: name.trim() || undefined,
    phone: phone.trim() || null,
    bio: bio.trim() || null,
    organization: isIndividual
      ? name.trim() || 'Individual Organizer'
      : organization.trim() || undefined,
    avatarUrl: cleanLogo,
    avatar_url: cleanLogo,
  };

  if (isOrgUser) {
    payload.applicant_type = applicantType;
    payload.organization_type = isIndividual ? null : organizationType.trim() || null;
    payload.applicant_position = isIndividual ? null : applicantPosition.trim() || null;
    payload.organization_description = bio.trim() || null;
    payload.organization_website = organizationWebsite.trim() || null;
    payload.organization_logo = cleanLogo;
    payload.organizer_bio = bio.trim() || null;
    payload.organizer_socials = socialsData;
  }

  return payload;
}

export function loadStoredSocials(userId: string) {
  try {
    const stored =
      localStorage.getItem(`sheeba_organizer_socials_${userId}`) ||
      localStorage.getItem('sheeba_organizer_socials');
    if (!stored) return null;
    const parsed = JSON.parse(stored);
    return {
      telegram: parsed.telegram || '',
      x: parsed.x || '',
      tiktok: parsed.tiktok || '',
      youtube: parsed.youtube || '',
    };
  } catch (e) {
    console.error(e);
    return null;
  }
}

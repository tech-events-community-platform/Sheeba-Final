import type { UserRole } from '../../../types/user';

export interface RegisterPayloadInput {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  selectedRole: UserRole;
  applicantType: 'Individual Organizer' | 'Organization / Institution';
  personalIntroduction: string;
  organization: string;
  organizationType: string;
  applicantPosition: string;
  organizationDescription: string;
  organizationWebsite: string;
  organizationLogo: string;
}

export function buildRegisterPayloads(input: RegisterPayloadInput) {
  const isOrg = input.applicantType === 'Organization / Institution';
  const trimmedIntro = input.personalIntroduction.trim();
  const trimmedOrg = input.organization.trim();
  const trimmedPos = input.applicantPosition.trim();
  const trimmedDesc = input.organizationDescription.trim();
  const trimmedWeb = input.organizationWebsite.trim() || undefined;
  const trimmedLogo = input.organizationLogo || undefined;
  const trimmedPhone = input.phone.trim() || undefined;
  const bio = !isOrg ? trimmedIntro : (trimmedDesc || undefined);

  const shared = {
    phone: trimmedPhone,
    applicantType: input.applicantType,
    applicant_type: input.applicantType,
    personalIntroduction: !isOrg ? trimmedIntro : undefined,
    personal_introduction: !isOrg ? trimmedIntro : undefined,
    organizationType: isOrg ? input.organizationType : undefined,
    organization_type: isOrg ? input.organizationType : undefined,
    applicantPosition: isOrg ? trimmedPos : undefined,
    applicant_position: isOrg ? trimmedPos : undefined,
    organizationDescription: isOrg ? trimmedDesc : undefined,
    organization_description: isOrg ? trimmedDesc : undefined,
    organizationWebsite: isOrg ? trimmedWeb : undefined,
    organization_website: isOrg ? trimmedWeb : undefined,
    organizationLogo: isOrg ? trimmedLogo : undefined,
    organization_logo: isOrg ? trimmedLogo : undefined,
    bio,
  };

  return {
    isOrg,
    trimmedOrg,
    validationPayload: {
      fullName: input.fullName,
      full_name: input.fullName,
      email: input.email,
      password: input.password,
      confirmPassword: input.confirmPassword,
      confirm_password: input.confirmPassword,
      role: input.selectedRole,
      organization: isOrg ? trimmedOrg : undefined,
      organization_name: isOrg ? trimmedOrg : undefined,
      ...shared,
    },
    apiPayload: {
      email: input.email.trim(),
      password: input.password,
      confirm_password: input.confirmPassword,
      full_name: input.fullName.trim(),
      role: input.selectedRole,
      organization: isOrg ? trimmedOrg : (input.fullName.trim() || undefined),
      ...shared,
    },
  };
}

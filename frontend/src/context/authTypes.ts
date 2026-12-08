import type { User, UserRole } from '../types/user';

export interface RegisterResult {
  user?: User;
  isPendingApproval?: boolean;
  requireOtp?: boolean;
  email?: string;
  message?: string;
}

export interface OrganizerApplyPayload {
  applicantType?: string;
  organization?: string;
  organizationType?: string;
  applicantPosition?: string;
  organizationDescription?: string;
  organizationWebsite?: string;
  organizationLogo?: string;
  personalIntroduction?: string;
  bio?: string;
  phone?: string;
  password?: string;
  socials?: Record<string, string>;
}

export interface ExhibitorRolePayload {
  companyName: string;
  industryCategory: string;
  companyPhone?: string;
  companyWebsite?: string;
  exhibitorDescription?: string;
  password?: string;
  companyLogo?: string;
  logoUrl?: string;
  avatar_url?: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  full_name: string;
  role?: UserRole;
  organization?: string;
  phone?: string;
  bio?: string;
  confirm_password?: string;
  confirmPassword?: string;
  applicant_type?: string;
  applicantType?: string;
  personal_introduction?: string;
  personalIntroduction?: string;
  organization_type?: string;
  organizationType?: string;
  applicant_position?: string;
  applicantPosition?: string;
  position?: string;
  organization_description?: string;
  organizationDescription?: string;
  organization_website?: string;
  organizationWebsite?: string;
  website?: string;
  organization_logo?: string;
  organizationLogo?: string;
  socials?: Record<string, string>;
}

export interface SponsorRegisterPayload {
  full_name: string;
  email: string;
  password: string;
  company_name: string;
  industry_category: string;
  company_phone: string;
  company_website?: string;
  company_description: string;
  company_logo?: string;
  sponsorship_objectives: string[];
  target_audience: string[];
  preferred_event_categories: string[];
  skills_and_interests: string[];
  preferred_locations?: string[];
  budget_range?: number;
  preferred_benefits?: string[];
  additional_preferences?: Record<string, any>;
}

export interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, role?: string) => Promise<User>;
  loginWithGoogle: (credential: string, role?: UserRole, mode?: 'login' | 'register') => Promise<User>;
  applyForOrganizer: (data: OrganizerApplyPayload) => Promise<{ user: User; message: string }>;
  switchRole: (targetRole: 'ATTENDEE' | 'ORGANIZER' | 'EXHIBITOR', password?: string) => Promise<User>;
  addExhibitorRole: (data: ExhibitorRolePayload) => Promise<{ user: User; message: string }>;
  register: (userData: RegisterPayload) => Promise<RegisterResult>;
  verifyRegistrationOtp: (email: string, otp: string) => Promise<User>;
  loginSponsor: (email: string, password: string) => Promise<User>;
  registerSponsor: (data: SponsorRegisterPayload) => Promise<{ user: User; message: string }>;
  loginSponsorWithGoogle: (credential: string, mode?: 'login' | 'register', sponsorData?: any) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

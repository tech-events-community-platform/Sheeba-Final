import { Request } from 'express';

export type UserRole = 'attendee' | 'organizer' | 'admin' | 'sponsor' | 'exhibitor';
export type ProfileVisibility = 'public' | 'private';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';
export type OrganizerApprovalStatus = 'none' | 'pending' | 'approved' | 'rejected' | 'more_info_needed';

export interface ISponsorRegistration {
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

export interface IUser {
  id: string;
  email: string;
  password_hash: string;
  full_name: string;
  role: UserRole;
  phone?: string | null;
  bio?: string | null;
  organization?: string | null;
  company_name?: string | null;
  industry_category?: string | null;
  company_website?: string | null;
  company_phone?: string | null;
  exhibitor_description?: string | null;
  google_id?: string | null;
  avatar_url?: string | null;
  visibility: ProfileVisibility;
  member_since: string;
  is_active: boolean;
  approval_status: ApprovalStatus;
  is_organizer?: boolean;
  organizer_approval_status?: OrganizerApprovalStatus;
  organizer_bio?: string | null;
  organizer_socials?: Record<string, string> | null;
  applicant_type?: string | null;
  organization_type?: string | null;
  applicant_position?: string | null;
  organization_description?: string | null;
  organization_website?: string | null;
  organization_logo?: string | null;
  organizer_rejection_reason?: string | null;
  organizer_info_requested_notes?: string | null;
  organizer_applied_at?: Date | string | null;
  is_exhibitor?: boolean;
  exhibitor_approval_status?: string;
  must_change_password?: boolean;
  created_at: Date;
  updated_at: Date;
  // Computed stats
  stats?: {
    meetupsCount: number;
    workshopsCount: number;
    hackathonsCount: number;
    totalEventsAttended: number;
  };
}

export type IUserSafe = Omit<IUser, 'password_hash'>;

export interface IJwtPayload {
  userId: string;
  email: string;
  role: UserRole;
  fullName: string;
  mustChangePassword?: boolean;
}

export interface AuthRequest extends Request {
  user?: IJwtPayload;
}

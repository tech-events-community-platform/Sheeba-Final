import { z } from 'zod';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  verifyRegistrationOtpSchema,
  resendRegistrationOtpSchema,
  verifyForgotPasswordOtpSchema,
  resetPasswordSchema,
  googleAuthSchema,
} from './auth/core.schema';
import {
  ORGANIZER_APPLICANT_TYPES,
  ORGANIZATION_TYPES,
} from './auth/organizerFormalization';
import {
  applyOrganizerSchema,
  adminRejectOrganizerSchema,
  adminRequestOrganizerInfoSchema,
  switchRoleSchema,
  addExhibitorRoleSchema,
} from './auth/organizer.schema';
import {
  SPONSORSHIP_OBJECTIVES,
  TARGET_AUDIENCES,
  PREFERRED_EVENT_CATEGORIES,
  PREDEFINED_SKILLS_INTERESTS,
  sponsorRegisterSchema,
  sponsorGoogleAuthSchema,
  sponsorOtpRequestSchema,
  sponsorVerifyOtpSchema,
  sponsorResetPasswordOtpSchema,
} from './auth/sponsorAuth.schema';

export {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  verifyRegistrationOtpSchema,
  resendRegistrationOtpSchema,
  verifyForgotPasswordOtpSchema,
  resetPasswordSchema,
  googleAuthSchema,
  ORGANIZER_APPLICANT_TYPES,
  ORGANIZATION_TYPES,
  applyOrganizerSchema,
  adminRejectOrganizerSchema,
  adminRequestOrganizerInfoSchema,
  switchRoleSchema,
  addExhibitorRoleSchema,
  SPONSORSHIP_OBJECTIVES,
  TARGET_AUDIENCES,
  PREFERRED_EVENT_CATEGORIES,
  PREDEFINED_SKILLS_INTERESTS,
  sponsorRegisterSchema,
  sponsorGoogleAuthSchema,
  sponsorOtpRequestSchema,
  sponsorVerifyOtpSchema,
  sponsorResetPasswordOtpSchema,
};

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type GoogleAuthInput = z.infer<typeof googleAuthSchema>;
export type ApplyOrganizerInput = z.infer<typeof applyOrganizerSchema>;
export type SwitchRoleInput = z.infer<typeof switchRoleSchema>;
export type SponsorRegisterInput = z.infer<typeof sponsorRegisterSchema>;
export type SponsorGoogleAuthInput = z.infer<typeof sponsorGoogleAuthSchema>;
export type SponsorOtpRequestInput = z.infer<typeof sponsorOtpRequestSchema>;
export type SponsorVerifyOtpInput = z.infer<typeof sponsorVerifyOtpSchema>;
export type SponsorResetPasswordOtpInput = z.infer<typeof sponsorResetPasswordOtpSchema>;
export type AddExhibitorRoleInput = z.infer<typeof addExhibitorRoleSchema>;

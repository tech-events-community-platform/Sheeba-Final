import type { User } from '../../types/user';
import { requestApi } from './client';
import { setAuthToken } from './cache';

export const sponsorAuthApi = {
  register: async (data: {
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
  }): Promise<{ user: User; message: string }> => {
    const res = await requestApi('/auth/sponsor/register', { method: 'POST', body: JSON.stringify(data) });
    return res.data;
  },

  login: async (creds: { email: string; password: string }): Promise<{ user: User; token: string }> => {
    const res = await requestApi('/auth/sponsor/login', { method: 'POST', body: JSON.stringify(creds) });
    if (res.data?.token) setAuthToken(res.data.token);
    return { user: res.data.user, token: res.data.token };
  },

  googleLogin: async (data: {
    credential: string;
    mode?: 'login' | 'register';
    company_name?: string;
    industry_category?: string;
    company_phone?: string;
    company_website?: string;
  }): Promise<{ user: User; token: string }> => {
    const res = await requestApi('/auth/sponsor/google', { method: 'POST', body: JSON.stringify(data) });
    if (res.data?.token) setAuthToken(res.data.token);
    return { user: res.data.user, token: res.data.token };
  },

  sendOtp: async (email: string): Promise<{ success: boolean; message: string }> => {
    const res = await requestApi('/auth/sponsor/forgot-password/otp', { method: 'POST', body: JSON.stringify({ email }) });
    return res.data || { success: true, message: res.message || 'OTP sent successfully.' };
  },

  verifyOtp: async (email: string, otp: string): Promise<{ success: boolean; message: string }> => {
    const res = await requestApi('/auth/sponsor/verify-otp', { method: 'POST', body: JSON.stringify({ email, otp }) });
    return res.data || { success: true, message: res.message || 'Code verified successfully.' };
  },

  resetPassword: async (email: string, otp: string, newPassword: string): Promise<{ success: boolean; message: string }> => {
    const res = await requestApi('/auth/sponsor/reset-password/otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp, newPassword }),
    });
    return res.data || { success: true, message: res.message || 'Password reset successfully.' };
  },
};

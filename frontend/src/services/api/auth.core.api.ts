import type { User, UserRole } from '../../types/user';
import { requestApi } from './client';
import { removeAuthToken, setAuthToken } from './cache';
import { sponsorAuthApi } from './auth.sponsor.api';

export const authCoreApi = {
  login: async (creds: { email: string; password: string; role?: string }): Promise<{ user: User; token: string }> => {
    const res = await requestApi('/auth/login', { method: 'POST', body: JSON.stringify(creds) });
    if (res.data?.token) setAuthToken(res.data.token);
    return { user: res.data.user, token: res.data.token };
  },

  applyOrganizer: async (data: Record<string, any>): Promise<{ user: User; message: string }> => {
    const res = await requestApi('/auth/apply-organizer', { method: 'POST', body: JSON.stringify(data) });
    return res.data;
  },

  switchRole: async (data: {
    targetRole: 'ATTENDEE' | 'ORGANIZER' | 'EXHIBITOR';
    password?: string;
  }): Promise<{ user: User; token: string }> => {
    const res = await requestApi('/auth/switch-role', { method: 'POST', body: JSON.stringify(data) });
    if (res.data?.token) setAuthToken(res.data.token);
    return { user: res.data.user, token: res.data.token };
  },

  addExhibitorRole: async (data: {
    companyName: string;
    industryCategory: string;
    companyPhone?: string;
    companyWebsite?: string;
    exhibitorDescription?: string;
    password?: string;
    companyLogo?: string;
    logoUrl?: string;
    avatar_url?: string;
  }): Promise<{ user: User; message: string }> => {
    const res = await requestApi<{ success: boolean; data: { user: User; message: string } }>('/auth/add-exhibitor-role', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  googleLogin: async (data: { credential: string; role?: string; mode?: 'login' | 'register' }): Promise<{ user: User; token: string }> => {
    const res = await requestApi('/auth/google', { method: 'POST', body: JSON.stringify(data) });
    if (res.data?.token) setAuthToken(res.data.token);
    return { user: res.data.user, token: res.data.token };
  },

  register: async (data: {
    email: string;
    password: string;
    full_name: string;
    role?: UserRole;
    [key: string]: any;
  }): Promise<{ user?: User; token?: string; isPendingApproval?: boolean; requireOtp?: boolean; email?: string; message?: string }> => {
    const res = await requestApi('/auth/register', { method: 'POST', body: JSON.stringify(data) });
    if (res.data?.token) setAuthToken(res.data.token);
    const isAttendee = data.role !== 'ORGANIZER';
    return {
      user: res.data?.user ?? res.user,
      token: res.data?.token ?? res.token,
      isPendingApproval: res.data?.isPendingApproval ?? res.isPendingApproval ?? false,
      requireOtp: res.data?.requireOtp ?? res.requireOtp ?? isAttendee,
      email: res.data?.email ?? res.email ?? data.email,
      message: res.data?.message ?? res.message,
    };
  },

  verifyRegistrationOtp: async (data: { email: string; otp: string }): Promise<{ user: User; token: string; message: string }> => {
    const res = await requestApi('/auth/verify-registration-otp', { method: 'POST', body: JSON.stringify(data) });
    if (res.data?.token) setAuthToken(res.data.token);
    return { user: res.data.user, token: res.data.token, message: res.data.message || res.message };
  },

  resendRegistrationOtp: async (email: string): Promise<{ success: boolean; message: string }> => {
    const res = await requestApi('/auth/resend-registration-otp', { method: 'POST', body: JSON.stringify({ email }) });
    return res.data || { success: true, message: res.message || 'OTP resent successfully.' };
  },

  getMe: async (): Promise<User | null> => {
    try {
      const res = await requestApi('/users/profile');
      return res.data;
    } catch {
      removeAuthToken();
      localStorage.removeItem('sheba_auth_user');
      return null;
    }
  },

  logout: async (): Promise<void> => {
    removeAuthToken();
    try {
      await requestApi('/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
  },

  forgotPassword: async (email: string): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await requestApi('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
      return res.data || { success: true, message: res.message || 'Verification code sent.' };
    } catch (e: any) {
      return { success: true, message: e.message || 'If an account exists, a verification code has been dispatched.' };
    }
  },

  verifyOtp: async (email: string, otp: string): Promise<{ success: boolean; message: string }> => {
    const res = await requestApi('/auth/verify-otp', { method: 'POST', body: JSON.stringify({ email, otp }) });
    return res.data || { success: true, message: res.message || 'Code verified successfully.' };
  },

  resetPasswordWithOtp: async (data: { email: string; otp: string; newPassword: string }): Promise<{ success: boolean; message: string }> => {
    const res = await requestApi('/auth/reset-password', { method: 'POST', body: JSON.stringify(data) });
    return res.data || { success: true, message: res.message || 'Password reset successfully.' };
  },

  resetPassword: async (token: string, newPassword: string): Promise<{ success: boolean; message: string }> => {
    const res = await requestApi('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, newPassword }) });
    return res.data || { success: true, message: 'Password reset successfully.' };
  },

  changePassword: async (data: {
    currentPassword: string;
    newPassword: string;
    confirmPassword?: string;
  }): Promise<{ success: boolean; message: string }> => {
    const res = await requestApi('/auth/change-password', { method: 'POST', body: JSON.stringify(data) });
    return res.data || { success: true, message: res.message || 'Password changed successfully.' };
  },

  getOrganizerResponseDetails: async (token: string): Promise<any> => {
    const res = await requestApi(`/auth/organizer-response-details?token=${encodeURIComponent(token)}`);
    return res.data;
  },

  submitOrganizerResponse: async (payload: any): Promise<any> => {
    const res = await requestApi('/auth/submit-organizer-response', { method: 'POST', body: JSON.stringify(payload) });
    return res.data || res;
  },

  sponsor: sponsorAuthApi,
};

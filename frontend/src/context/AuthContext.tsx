import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User, UserRole } from '../types/user';
import { api, getAuthToken, removeAuthToken } from '../services/api';
import type {
  AuthContextType,
  ExhibitorRolePayload,
  OrganizerApplyPayload,
  RegisterPayload,
  RegisterResult,
  SponsorRegisterPayload,
} from './authTypes';

export type { RegisterResult } from './authTypes';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const persistSessionUser = (u: User | null): void => {
  if (u) {
    localStorage.setItem('sheba_auth_user', JSON.stringify(u));
  } else {
    localStorage.removeItem('sheba_auth_user');
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const runSessionAction = async <T,>(action: () => Promise<T>, syncUser?: (result: T) => User | undefined): Promise<T> => {
    setIsLoading(true);
    try {
      const result = await action();
      const nextUser = syncUser ? syncUser(result) : undefined;
      if (nextUser) {
        setUser(nextUser);
        persistSessionUser(nextUser);
      }
      return result;
    } finally {
      setIsLoading(false);
    }
  };

  const refreshUser = async () => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      persistSessionUser(null);
      setIsLoading(false);
      return;
    }
    try {
      const currentUser = await api.auth.getMe();
      setUser(currentUser || null);
      persistSessionUser(currentUser || null);
    } catch (e) {
      console.error('Failed to load session user:', e);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = (email: string, password: string, role?: string) =>
    runSessionAction(() => api.auth.login({ email, password, role }), (res) => res.user).then((r) => r.user);

  const applyForOrganizer = (data: OrganizerApplyPayload) =>
    runSessionAction(() => api.auth.applyOrganizer(data), (res) => res.user);

  const switchRole = (targetRole: 'ATTENDEE' | 'ORGANIZER' | 'EXHIBITOR', password?: string) =>
    runSessionAction(() => api.auth.switchRole({ targetRole, password }), (res) => res.user).then((r) => r.user);

  const addExhibitorRole = (data: ExhibitorRolePayload) =>
    runSessionAction(() => api.auth.addExhibitorRole(data), (res) => res.user);

  const loginWithGoogle = (credential: string, role?: UserRole, mode?: 'login' | 'register') =>
    runSessionAction(() => api.auth.googleLogin({ credential, role, mode }), (res) => res.user).then((r) => r.user);

  const register = (userData: RegisterPayload): Promise<RegisterResult> =>
    runSessionAction(
      async () => {
        const res = await api.auth.register(userData);
        if (!res.isPendingApproval && !res.requireOtp && res.user) {
          setUser(res.user);
          persistSessionUser(res.user);
        }
        return {
          user: res.user,
          isPendingApproval: res.isPendingApproval,
          requireOtp: res.requireOtp ?? userData.role !== 'ORGANIZER',
          email: res.email || userData.email,
          message: res.message,
        };
      }
    );

  const verifyRegistrationOtp = (email: string, otp: string) =>
    runSessionAction(() => api.auth.verifyRegistrationOtp({ email, otp }), (res) => res.user).then((r) => r.user);

  const loginSponsor = (email: string, password: string) =>
    runSessionAction(() => api.auth.sponsor.login({ email, password }), (res) => res.user).then((r) => r.user);

  const registerSponsor = (data: SponsorRegisterPayload) =>
    runSessionAction(() => api.auth.sponsor.register(data));

  const loginSponsorWithGoogle = (credential: string, mode?: 'login' | 'register', sponsorData?: any) =>
    runSessionAction(
      () => api.auth.sponsor.googleLogin({ credential, mode, ...sponsorData }),
      (res) => res.user
    ).then((r) => r.user);

  const logout = async () => {
    setIsLoading(true);
    try {
      await api.auth.logout();
    } finally {
      setUser(null);
      persistSessionUser(null);
      removeAuthToken();
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user ? user.role : null,
        isAuthenticated: !!user,
        isLoading,
        login,
        loginWithGoogle,
        loginSponsor,
        registerSponsor,
        loginSponsorWithGoogle,
        applyForOrganizer,
        switchRole,
        addExhibitorRole,
        register,
        verifyRegistrationOtp,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

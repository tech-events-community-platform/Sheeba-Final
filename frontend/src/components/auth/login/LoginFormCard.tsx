import React from 'react';
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Clock,
  User as UserIcon,
  UserCheck,
} from 'lucide-react';
import { Button } from '../../ui/Button';
import { LoginPasswordAndSubmit, LoginSocialAndFooter } from './LoginPasswordAndSocial';

interface LoginFormCardProps {
  authMode: 'login' | 'signup';
  setAuthMode: (mode: 'login' | 'signup') => void;
  loginRole: 'ATTENDEE' | 'ORGANIZER';
  setLoginRole: (role: 'ATTENDEE' | 'ORGANIZER') => void;
  redirectTarget: string | null;
  email: string;
  setEmail: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  showPassword: boolean;
  setShowPassword: (v: boolean) => void;
  fullName: string;
  setFullName: (v: string) => void;
  organization: string;
  setOrganization: (v: string) => void;
  isLoading: boolean;
  errorMsg: string | null;
  setErrorMsg: (v: string | null) => void;
  successMsg: string | null;
  isPendingNotice: boolean;
  setIsPendingNotice: (v: boolean) => void;
  onSubmit: (e: React.FormEvent) => void;
  onGoogleSuccess: (credential?: string) => void;
}

export const LoginFormCard: React.FC<LoginFormCardProps> = (p) => (
  <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E8DDD7] shadow-sm space-y-3 sm:space-y-3.5">
    <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#FAF7F5] rounded-xl border border-[#E8DDD7]">
      {[
        { key: 'ATTENDEE' as const, label: 'Attendee', icon: <UserCheck className="w-3.5 h-3.5" /> },
        { key: 'ORGANIZER' as const, label: 'Organizer', icon: <Briefcase className="w-3.5 h-3.5" /> },
      ].map((r) => (
        <button
          key={r.key}
          type="button"
          onClick={() => {
            p.setLoginRole(r.key);
            p.setErrorMsg(null);
            p.setIsPendingNotice(false);
          }}
          className={`flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            p.loginRole === r.key
              ? 'bg-[#63474D] text-white shadow-xs'
              : 'text-[#756366] hover:text-[#2D1F23]'
          }`}
        >
          {r.icon}
          <span>{r.label}</span>
        </button>
      ))}
    </div>

    {p.isPendingNotice && (
      <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-1.5">
        <div className="flex items-center gap-1.5 font-bold">
          <Clock className="w-3.5 h-3.5 text-amber-700 animate-pulse" />
          <span>Organizer Approval Pending</span>
        </div>
        <p className="text-[11px] text-amber-800 leading-snug">
          Your application has been submitted and is currently in review.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          fullWidth
          onClick={() => {
            p.setLoginRole('ATTENDEE');
            p.setIsPendingNotice(false);
            p.setErrorMsg(null);
          }}
          className="py-1.5 text-xs font-bold"
        >
          Sign In as Attendee Instead
        </Button>
      </div>
    )}

    {p.errorMsg && !p.isPendingNotice && (
      <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <span>{p.errorMsg}</span>
        </div>
      </div>
    )}

    {p.successMsg && (
      <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-start gap-2">
        <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-emerald-600" />
        <span>{p.successMsg}</span>
      </div>
    )}

    <form onSubmit={p.onSubmit} className="space-y-3">
      {p.authMode === 'signup' && (
        <div>
          <label htmlFor="login-fullname" className="block text-xs font-semibold text-[#2D1F23] mb-1 cursor-pointer">
            Full Name
          </label>
          <div className="relative">
            <UserIcon className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#756366] pointer-events-none" />
            <input
              id="login-fullname"
              name="fullName"
              type="text"
              required
              placeholder="Abebe Bikila"
              value={p.fullName}
              onChange={(e) => p.setFullName(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs sm:text-sm text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] focus:bg-white transition-all"
            />
          </div>
        </div>
      )}

      {p.authMode === 'signup' && p.loginRole === 'ORGANIZER' && (
        <div>
          <label htmlFor="login-organization" className="block text-xs font-semibold text-[#2D1F23] mb-1 cursor-pointer">
            Organization / Community Name
          </label>
          <div className="relative">
            <Briefcase className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#756366] pointer-events-none" />
            <input
              id="login-organization"
              name="organization"
              type="text"
              placeholder="e.g. GDG Addis, ALX Tech Community"
              value={p.organization}
              onChange={(e) => p.setOrganization(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs sm:text-sm text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] focus:bg-white transition-all"
            />
          </div>
        </div>
      )}

      <div>
        <label htmlFor="login-email" className="block text-xs font-semibold text-[#2D1F23] mb-1 cursor-pointer">
          Email Address
        </label>
        <div className="relative">
          <img src="/mail-icon.webp" alt="Email" className="w-3.5 h-3.5 object-contain absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none select-none" />
          <input
            id="login-email"
            name="email"
            type="email"
            required
            tabIndex={1}
            autoComplete={p.authMode === 'signup' ? 'off' : 'email'}
            placeholder="name@example.com"
            value={p.email}
            onChange={(e) => p.setEmail(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs sm:text-sm text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] focus:bg-white transition-all"
          />
        </div>
      </div>

      <LoginPasswordAndSubmit
        authMode={p.authMode}
        loginRole={p.loginRole}
        email={p.email}
        password={p.password}
        setPassword={p.setPassword}
        showPassword={p.showPassword}
        setShowPassword={p.setShowPassword}
        isLoading={p.isLoading}
      />
    </form>

    <LoginSocialAndFooter
      authMode={p.authMode}
      setAuthMode={p.setAuthMode}
      redirectTarget={p.redirectTarget}
      setErrorMsg={p.setErrorMsg}
      onGoogleSuccess={p.onGoogleSuccess}
    />
  </div>
);

import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  HelpCircle,
  RotateCw,
  X,
} from 'lucide-react';
import { Button } from '../../ui/Button';

interface LoginForgotPasswordModalProps {
  isOpen: boolean;
  forgotStep: 1 | 2 | 3;
  setForgotStep: (step: 1 | 2 | 3) => void;
  forgotEmail: string;
  setForgotEmail: (v: string) => void;
  forgotOtp: string;
  setForgotOtp: (v: string) => void;
  forgotNewPassword: string;
  setForgotNewPassword: (v: string) => void;
  forgotConfirmPassword: string;
  setForgotConfirmPassword: (v: string) => void;
  showNewPassword: boolean;
  setShowNewPassword: (v: boolean) => void;
  forgotLoading: boolean;
  forgotError: string | null;
  forgotSuccess: string | null;
  forgotTimeLeft: number;
  forgotResendCooldown: number;
  onClose: () => void;
  onStep1: (e: React.FormEvent) => void;
  onStep2: (e: React.FormEvent) => void;
  onResend: () => void;
  onStep3: (e: React.FormEvent) => void;
}

export const LoginForgotPasswordModal: React.FC<LoginForgotPasswordModalProps> = (p) => {
  if (!p.isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div onClick={p.onClose} className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity" />
      <div className="relative bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-gray-100 z-10 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#63474D]" />
            <h3 className="font-serif font-bold text-base text-[#2D1F23]">Reset Password</h3>
          </div>
          <button type="button" onClick={p.onClose} className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-between text-[11px] font-semibold text-[#756366] pb-1 border-b border-gray-50">
          <span className={p.forgotStep === 1 ? 'text-[#63474D] font-bold' : ''}>1. Request Code</span>
          <span className={p.forgotStep === 2 ? 'text-[#63474D] font-bold' : ''}>2. Enter OTP</span>
          <span className={p.forgotStep === 3 ? 'text-[#63474D] font-bold' : ''}>3. New Password</span>
        </div>

        {p.forgotError && (
          <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
            <span className="flex-1">{p.forgotError}</span>
          </div>
        )}

        {p.forgotSuccess && p.forgotStep !== 3 && (
          <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-start gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
            <span className="flex-1">{p.forgotSuccess}</span>
          </div>
        )}

        {p.forgotStep === 1 && (
          <form onSubmit={p.onStep1} className="space-y-3">
            <p className="text-xs text-[#756366]">Enter your registered email address to receive a 6-digit verification code.</p>
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Email</label>
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={p.forgotEmail}
                onChange={(e) => p.setForgotEmail(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
              />
            </div>
            <Button type="submit" fullWidth variant="primary" size="sm" isLoading={p.forgotLoading}>
              Send Verification Code
            </Button>
          </form>
        )}

        {p.forgotStep === 2 && (
          <form onSubmit={p.onStep2} className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#756366]">Sent to: <strong className="text-[#2D1F23]">{p.forgotEmail}</strong></span>
              <div className={`inline-flex items-center gap-1 text-[11px] font-semibold ${p.forgotTimeLeft <= 30 ? 'text-red-600' : 'text-[#756366]'}`}>
                <Clock className="w-3 h-3" />
                <span>{Math.floor(p.forgotTimeLeft / 60)}:{(p.forgotTimeLeft % 60).toString().padStart(2, '0')}</span>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">6-Digit Verification Code</label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                required
                placeholder="123456"
                value={p.forgotOtp}
                onChange={(e) => p.setForgotOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full text-center tracking-[0.3em] font-mono font-bold text-lg py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
              />
            </div>
            <Button type="submit" fullWidth variant="primary" size="sm" isLoading={p.forgotLoading} disabled={p.forgotOtp.length !== 6 || p.forgotTimeLeft <= 0}>
              Verify Code
            </Button>
            <div className="flex items-center justify-between pt-1 text-xs">
              <button type="button" onClick={() => p.setForgotStep(1)} className="text-xs text-gray-500 hover:text-gray-700">Change Email</button>
              <button
                type="button"
                onClick={p.onResend}
                disabled={p.forgotResendCooldown > 0 || p.forgotLoading}
                className={`inline-flex items-center gap-1 text-xs font-semibold ${p.forgotResendCooldown > 0 ? 'text-gray-400 cursor-not-allowed' : 'text-[#63474D] hover:underline'}`}
              >
                <RotateCw className="w-3 h-3" />
                {p.forgotResendCooldown > 0 ? `Resend (${p.forgotResendCooldown}s)` : 'Resend Code'}
              </button>
            </div>
          </form>
        )}

        {p.forgotStep === 3 &&
          (p.forgotSuccess && !p.forgotError && p.forgotLoading === false && p.forgotSuccess.includes('successfully') ? (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 space-y-3 text-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <p className="font-semibold">{p.forgotSuccess}</p>
              <Button size="sm" fullWidth variant="primary" onClick={p.onClose}>Sign In with New Password</Button>
            </div>
          ) : (
            <form onSubmit={p.onStep3} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#2D1F23] mb-1">New Password</label>
                <div className="relative">
                  <input
                    type={p.showNewPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={p.forgotNewPassword}
                    onChange={(e) => p.setForgotNewPassword(e.target.value)}
                    className="w-full px-3 py-2 pr-9 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
                  />
                  <button type="button" onClick={() => p.setShowNewPassword(!p.showNewPassword)} className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-600">
                    {p.showNewPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#2D1F23] mb-1">Confirm New Password</label>
                <input
                  type={p.showNewPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={p.forgotConfirmPassword}
                  onChange={(e) => p.setForgotConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
                />
              </div>
              <Button type="submit" fullWidth variant="primary" size="sm" isLoading={p.forgotLoading}>Reset Password</Button>
            </form>
          ))}
      </div>
    </div>
  );
};

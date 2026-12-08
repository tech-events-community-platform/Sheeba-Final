import React from 'react';
import { Clock, Eye, EyeOff, Lock, RotateCw, ShieldCheck, Terminal } from 'lucide-react';
import { Button } from '../../ui/Button';

interface ForgotPasswordStepsProps {
  step: 1 | 2 | 3;
  email: string;
  setEmail: (v: string) => void;
  otp: string;
  setOtp: (v: string) => void;
  newPassword: string;
  setNewPassword: (v: string) => void;
  confirmPassword: string;
  setConfirmPassword: (v: string) => void;
  showPassword: boolean;
  setShowPassword: (v: boolean) => void;
  showConfirmPassword: boolean;
  setShowConfirmPassword: (v: boolean) => void;
  isLoading: boolean;
  resendCooldown: number;
  onSendOtp: (e: React.FormEvent) => void;
  onResendOtp: () => void;
  onVerifyOtp: (e: React.FormEvent) => void;
  onResetPassword: (e: React.FormEvent) => void;
  onChangeEmail: () => void;
}

const PasswordInput: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  show: boolean;
  onToggleShow: () => void;
  autoFocus?: boolean;
  hint?: string;
}> = ({ label, value, onChange, show, onToggleShow, autoFocus, hint }) => (
  <div>
    <label className="block text-xs font-bold text-[#2D1F23] mb-1">
      {label} <span className="text-red-500">*</span>
    </label>
    <div className="relative">
      <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
      <input
        type={show ? 'text' : 'password'}
        required
        minLength={6}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="••••••••"
        autoFocus={autoFocus}
        className="w-full pl-9 pr-10 py-2.5 text-xs bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl focus:outline-none focus:border-[#63474D] focus:bg-white text-[#2D1F23]"
      />
      <button type="button" onClick={onToggleShow} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600">
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
    {hint && <p className="text-[10px] text-gray-500 mt-1">{hint}</p>}
  </div>
);

export const ForgotPasswordSteps: React.FC<ForgotPasswordStepsProps> = (props) => {
  if (props.step === 1) {
    return (
      <form onSubmit={props.onSendOtp} className="space-y-4 animate-fade-in">
        <div>
          <label className="block text-xs font-bold text-[#2D1F23] mb-1">
            Corporate Work Email <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <img src="/mail-icon.webp" alt="Email" className="w-4 h-4 object-contain absolute left-3 top-3" />
            <input
              type="email"
              required
              value={props.email}
              onChange={(e) => props.setEmail(e.target.value)}
              placeholder="partner@company.com"
              className="w-full pl-9 pr-3 py-2.5 text-xs bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl focus:outline-none focus:border-[#63474D] focus:bg-white text-[#2D1F23]"
            />
          </div>
          <p className="text-[11px] text-gray-500 mt-1">Must be an existing registered sponsor account.</p>
        </div>
        <Button type="submit" fullWidth size="md" variant="primary" disabled={props.isLoading} className="font-bold py-3">
          {props.isLoading ? 'Checking Account & Generating OTP...' : 'Send 6-Digit OTP Code'}
        </Button>
        <div className="p-3 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl flex items-start gap-2 text-[11px] text-gray-600">
          <p>
            <strong>Notice:</strong> Your 6-digit verification code will be dispatched to your corporate email via Brevo.
          </p>
        </div>
      </form>
    );
  }

  if (props.step === 2) {
    return (
      <form onSubmit={props.onVerifyOtp} className="space-y-4 animate-fade-in">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-bold text-[#2D1F23]">Enter 6-Digit Verification Code</label>
            <span className="text-[11px] text-gray-500 font-mono inline-flex items-center gap-1">
              <Clock className="w-3 h-3 text-[#FFA686]" />
              <span>15 min expiry</span>
            </span>
          </div>
          <input
            type="text"
            required
            maxLength={6}
            value={props.otp}
            onChange={(e) => props.setOtp(e.target.value.replace(/\D/g, ''))}
            placeholder="123456"
            autoFocus
            className="w-full py-3.5 text-center tracking-[10px] font-mono text-2xl font-extrabold bg-[#FAF7F5] border-2 border-[#E8DDD7] focus:border-[#63474D] rounded-xl focus:outline-none text-[#63474D] shadow-inner"
          />
          <p className="text-[11px] text-gray-500 mt-1 text-center">
            Dispatched to <strong className="text-[#2D1F23]">{props.email}</strong>
          </p>
        </div>
        <div className="flex items-center justify-between text-xs pt-1">
          <button type="button" onClick={props.onChangeEmail} className="text-gray-500 hover:text-gray-800 underline decoration-dotted">
            Change email
          </button>
          <button
            type="button"
            onClick={props.onResendOtp}
            disabled={props.resendCooldown > 0 || props.isLoading}
            className={`inline-flex items-center gap-1.5 font-semibold ${
              props.resendCooldown > 0 ? 'text-gray-400 cursor-not-allowed' : 'text-[#63474D] hover:underline'
            }`}
          >
            <RotateCw className={`w-3.5 h-3.5 ${props.resendCooldown > 0 ? '' : 'text-[#FFA686]'}`} />
            <span>{props.resendCooldown > 0 ? `Resend code (${props.resendCooldown}s)` : 'Resend Code'}</span>
          </button>
        </div>
        <Button type="submit" fullWidth size="md" variant="primary" disabled={props.isLoading || props.otp.trim().length !== 6} className="font-bold py-3">
          {props.isLoading ? 'Authenticating Code...' : 'Verify Code & Proceed →'}
        </Button>
        <div className="p-3 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl flex items-start gap-2 text-[11px] text-gray-600">
          <Terminal className="w-3.5 h-3.5 text-[#63474D] flex-shrink-0 mt-0.5" />
          <p>
            Check your terminal running backend{' '}
            <code className="font-mono bg-white px-1 py-0.5 rounded border border-gray-200">npm run dev</code> to copy the printed 6-digit code.
          </p>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={props.onResetPassword} className="space-y-4 animate-fade-in">
      <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-800">
        <span className="inline-flex items-center gap-1.5 font-bold">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Identity Authenticated</span>
        </span>
        <span className="text-[11px] font-mono text-emerald-700">{props.email}</span>
      </div>
      <PasswordInput
        label="New Corporate Password"
        value={props.newPassword}
        onChange={props.setNewPassword}
        show={props.showPassword}
        onToggleShow={() => props.setShowPassword(!props.showPassword)}
        autoFocus
        hint="Minimum 6 characters"
      />
      <PasswordInput
        label="Confirm New Password"
        value={props.confirmPassword}
        onChange={props.setConfirmPassword}
        show={props.showConfirmPassword}
        onToggleShow={() => props.setShowConfirmPassword(!props.showConfirmPassword)}
      />
      <Button
        type="submit"
        fullWidth
        size="md"
        variant="primary"
        disabled={props.isLoading || !props.newPassword || !props.confirmPassword}
        className="font-bold py-3 mt-2"
      >
        {props.isLoading ? 'Updating Password...' : 'Save New Password & Sign In'}
      </Button>
    </form>
  );
};

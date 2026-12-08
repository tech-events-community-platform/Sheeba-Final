import React from 'react';
import { Clock, Eye, EyeOff, Lock, Mail, RotateCw, ShieldCheck } from 'lucide-react';
import { Button } from '../../ui/Button';
import { formatCountdownTime } from './useForgotPassword';

interface Step1Props {
  email: string;
  setEmail: (v: string) => void;
  isLoading: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export const ForgotStep1EmailForm: React.FC<Step1Props> = ({
  email, setEmail, isLoading, onSubmit,
}) => (
  <form onSubmit={onSubmit} className="space-y-4">
    <div>
      <label className="block text-xs font-bold text-[#2D1F23] mb-1">Account Email</label>
      <div className="relative">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@example.com"
          required
          autoFocus
          className="w-full pl-9 pr-3 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
        />
        <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
      </div>
    </div>

    <Button type="submit" variant="primary" fullWidth isLoading={isLoading} className="py-2.5 text-xs font-bold rounded-xl">
      Send 6-Digit Code
    </Button>
  </form>
);

interface Step2Props {
  otp: string;
  setOtp: (v: string) => void;
  timeLeft: number;
  resendCooldown: number;
  isLoading: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onChangeEmail: () => void;
  onResendOtp: () => void;
}

export const ForgotStep2OtpForm: React.FC<Step2Props> = ({
  otp, setOtp, timeLeft, resendCooldown, isLoading, onSubmit, onChangeEmail, onResendOtp,
}) => (
  <form onSubmit={onSubmit} className="space-y-4">
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs font-bold text-[#2D1F23]">6-Digit Verification Code</label>
        <div className={`inline-flex items-center gap-1 text-[11px] font-semibold ${timeLeft <= 30 ? 'text-red-600' : 'text-[#756366]'}`}>
          <Clock className="w-3.5 h-3.5" />
          <span>Expires in {formatCountdownTime(timeLeft)}</span>
        </div>
      </div>
      <input
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        value={otp}
        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
        placeholder="123456"
        required
        autoFocus
        className="w-full px-4 py-3 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-center text-2xl font-mono font-bold tracking-[0.3em] text-[#63474D] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
      />
      <p className="text-[11px] text-[#756366] text-center mt-1.5">
        Check your inbox and spam folder for the code from Sheeba.
      </p>
    </div>

    <Button
      type="submit"
      variant="primary"
      fullWidth
      isLoading={isLoading}
      disabled={otp.length !== 6 || timeLeft <= 0}
      className="py-2.5 text-xs font-bold rounded-xl"
    >
      Verify Code & Continue
    </Button>

    <div className="flex items-center justify-between pt-1">
      <button type="button" onClick={onChangeEmail} className="text-xs font-medium text-[#756366] hover:text-[#2D1F23] transition-colors">
        Change Email
      </button>
      <button
        type="button"
        onClick={onResendOtp}
        disabled={resendCooldown > 0 || isLoading}
        className={`inline-flex items-center gap-1 text-xs font-bold transition-colors ${
          resendCooldown > 0 || isLoading ? 'text-gray-400 cursor-not-allowed' : 'text-[#63474D] hover:underline cursor-pointer'
        }`}
      >
        <RotateCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
        <span>{resendCooldown > 0 ? `Resend code (${resendCooldown}s)` : 'Resend Code'}</span>
      </button>
    </div>
  </form>
);

interface Step3Props {
  newPassword: string;
  setNewPassword: (v: string) => void;
  confirmPassword: string;
  setConfirmPassword: (v: string) => void;
  showPassword: boolean;
  setShowPassword: (v: boolean) => void;
  showConfirmPassword: boolean;
  setShowConfirmPassword: (v: boolean) => void;
  isLoading: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export const ForgotStep3ResetForm: React.FC<Step3Props> = ({
  newPassword, setNewPassword,
  confirmPassword, setConfirmPassword,
  showPassword, setShowPassword,
  showConfirmPassword, setShowConfirmPassword,
  isLoading, onSubmit,
}) => (
  <form onSubmit={onSubmit} className="space-y-4">
    <div>
      <label className="block text-xs font-bold text-[#2D1F23] mb-1">New Password</label>
      <div className="relative">
        <input
          type={showPassword ? 'text' : 'password'}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="••••••••"
          required
          autoFocus
          minLength={6}
          className="w-full pl-9 pr-9 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
        />
        <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3 text-gray-400 hover:text-gray-600">
          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      <p className="text-[11px] text-[#756366] mt-1">Must be at least 6 characters long.</p>
    </div>

    <div>
      <label className="block text-xs font-bold text-[#2D1F23] mb-1">Confirm New Password</label>
      <div className="relative">
        <input
          type={showConfirmPassword ? 'text' : 'password'}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="••••••••"
          required
          minLength={6}
          className="w-full pl-9 pr-9 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
        />
        <ShieldCheck className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
        <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-3 text-gray-400 hover:text-gray-600">
          {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>

    <Button type="submit" variant="primary" fullWidth isLoading={isLoading} className="py-2.5 text-xs font-bold rounded-xl">
      Reset Password
    </Button>
  </form>
);

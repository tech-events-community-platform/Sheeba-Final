import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Clock, KeyRound, Mail, RotateCw } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { formatOtpCountdown, useVerifyOtp } from '../../components/auth/otp/useVerifyOtp';

export const VerifyOtpPage: React.FC = () => {
  const o = useVerifyOtp();

  return (
    <div className="w-full max-w-[420px] mx-auto px-4 py-6 space-y-4">
      <div className="text-center space-y-1">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#63474D]/10 text-[#63474D] mb-2">
          <KeyRound className="w-6 h-6" />
        </div>
        <h1 className="font-serif text-2xl font-extrabold text-[#2D1F23] tracking-tight">
          Verify Your Account
        </h1>
        <p className="text-xs text-[#756366] max-w-xs mx-auto leading-relaxed">
          We sent a 6-digit verification code to{' '}
          <span className="font-semibold text-[#2D1F23]">{o.email || 'your email'}</span> via Brevo.
        </p>
      </div>

      <div className="bg-white border border-[#E8DDD7] rounded-3xl p-6 shadow-sm space-y-4">
        {o.errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs text-red-700 animate-fadeIn">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <p className="flex-1">{o.errorMsg}</p>
          </div>
        )}

        {o.successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-2.5 text-xs text-emerald-800 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <p className="flex-1">{o.successMsg}</p>
          </div>
        )}

        <form onSubmit={o.handleVerify} className="space-y-4">
          {!o.stateEmail && (
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Account Email</label>
              <div className="relative">
                <input
                  type="email"
                  value={o.email}
                  onChange={(e) => o.setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  className="w-full pl-9 pr-3 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
                />
                <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-[#2D1F23]">6-Digit Verification Code</label>
              <div className={`inline-flex items-center gap-1 text-[11px] font-semibold ${o.timeLeft <= 30 ? 'text-red-600' : 'text-[#756366]'}`}>
                <Clock className="w-3.5 h-3.5" />
                <span>Expires in {formatOtpCountdown(o.timeLeft)}</span>
              </div>
            </div>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              value={o.otp}
              onChange={(e) => o.setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="123456"
              autoFocus
              className="w-full text-center tracking-[0.4em] font-mono font-bold text-xl py-3 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            fullWidth
            isLoading={o.isLoading}
            disabled={o.otp.length !== 6 || o.timeLeft <= 0}
          >
            Verify & Create Account
          </Button>
        </form>

        <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
          <span className="text-[#756366]">Didn't receive the email?</span>
          <button
            type="button"
            onClick={o.handleResend}
            disabled={o.resendCooldown > 0 || o.isLoading}
            className={`inline-flex items-center gap-1 font-semibold ${
              o.resendCooldown > 0 ? 'text-gray-400 cursor-not-allowed' : 'text-[#63474D] hover:underline'
            }`}
          >
            <RotateCw className={`w-3.5 h-3.5 ${o.resendCooldown > 0 ? '' : 'text-[#FFA686]'}`} />
            {o.resendCooldown > 0 ? `Resend code (${o.resendCooldown}s)` : 'Resend Code'}
          </button>
        </div>
      </div>

      <div className="text-center">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-[#756366] hover:text-[#2D1F23] transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sign In</span>
        </Link>
      </div>
    </div>
  );
};

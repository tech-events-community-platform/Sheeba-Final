import React from 'react';
import { Link } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
import { Button } from '../../ui/Button';

interface LoginPasswordAndSocialProps {
  authMode: 'login' | 'signup';
  setAuthMode: (mode: 'login' | 'signup') => void;
  loginRole: 'ATTENDEE' | 'ORGANIZER';
  redirectTarget: string | null;
  email: string;
  password: string;
  setPassword: (v: string) => void;
  showPassword: boolean;
  setShowPassword: (v: boolean) => void;
  isLoading: boolean;
  setErrorMsg: (v: string | null) => void;
  onGoogleSuccess: (credential?: string) => void;
}

export const LoginPasswordAndSubmit: React.FC<
  Pick<
    LoginPasswordAndSocialProps,
    | 'authMode'
    | 'loginRole'
    | 'email'
    | 'password'
    | 'setPassword'
    | 'showPassword'
    | 'setShowPassword'
    | 'isLoading'
  >
> = (p) => (
  <>
    <div>
      <div className="flex items-center justify-between mb-1">
        <label htmlFor="login-password" className="block text-xs font-semibold text-[#2D1F23] cursor-pointer">
          Password
        </label>
        {p.authMode === 'login' && (
          <Link to="/forgot-password" state={{ email: p.email }} tabIndex={3} className="text-xs font-semibold text-[#63474D] hover:underline cursor-pointer">
            Forgot password?
          </Link>
        )}
      </div>
      <div className="relative">
        <Lock className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#756366] pointer-events-none select-none" />
        <input
          id="login-password"
          name="password"
          type={p.showPassword ? 'text' : 'password'}
          required
          tabIndex={2}
          autoComplete={p.authMode === 'signup' ? 'new-password' : 'current-password'}
          placeholder="••••••••"
          value={p.password}
          onChange={(e) => p.setPassword(e.target.value)}
          className="w-full pl-9 pr-10 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs sm:text-sm text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] focus:bg-white transition-all"
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => p.setShowPassword(!p.showPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#756366] hover:text-[#2D1F23] transition-colors p-1 focus:outline-none cursor-pointer"
          aria-label={p.showPassword ? 'Hide password' : 'Show password'}
          title={p.showPassword ? 'Hide password' : 'Show password'}
        >
          {p.showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>

    <Button type="submit" fullWidth variant="primary" isLoading={p.isLoading} className="mt-1.5 py-2.5 text-xs sm:text-sm font-bold rounded-xl shadow-xs hover:shadow-sm transition-all cursor-pointer">
      {p.authMode === 'login' ? 'Sign In' : p.loginRole === 'ORGANIZER' ? 'Register as Organizer' : 'Create Attendee Account'}
    </Button>
  </>
);

export const LoginSocialAndFooter: React.FC<
  Pick<
    LoginPasswordAndSocialProps,
    'authMode' | 'setAuthMode' | 'redirectTarget' | 'setErrorMsg' | 'onGoogleSuccess'
  >
> = (p) => (
  <>
    <div className="space-y-2.5 pt-1">
      <div className="relative text-center">
        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-[#E8DDD7]" /></div>
        <span className="relative bg-white px-2.5 text-[11px] text-[#756366] uppercase font-bold tracking-wider">Or continue with</span>
      </div>
      <div className="flex justify-center w-full">
        <GoogleLogin
          onSuccess={(cred) => p.onGoogleSuccess(cred.credential)}
          onError={() => p.setErrorMsg('Google login was cancelled or failed.')}
          text={p.authMode === 'login' ? 'signin_with' : 'signup_with'}
          shape="pill"
          width="100%"
        />
      </div>
    </div>

    <div className="pt-3 text-center border-t border-[#E8DDD7] space-y-1.5">
      <p className="text-xs text-[#756366]">
        {p.authMode === 'login' ? (
          <>Organizing an event?{' '}<Link to={`/register?role=organizer${p.redirectTarget ? `&redirect=${encodeURIComponent(p.redirectTarget)}` : ''}`} className="font-bold text-[#63474D] hover:underline cursor-pointer">Register as Organizer</Link></>
        ) : (
          <>Already have an account?{' '}<button type="button" onClick={() => { p.setAuthMode('login'); p.setErrorMsg(null); }} className="font-bold text-[#63474D] hover:underline cursor-pointer">Sign In</button></>
        )}
      </p>
      <div>
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-[#756366] hover:text-[#2D1F23] transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>
      </div>
    </div>
  </>
);

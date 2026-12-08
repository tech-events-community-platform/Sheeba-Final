import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Button } from '../../components/ui/Button';
import { changePasswordSchema, validateForm } from '../../schemas';
import { PasswordInputField } from '../../components/auth/password/PasswordInputField';

export const ChangePasswordPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const isForcedChange = Boolean(user?.mustChangePassword);

  const getSettingsPath = () => {
    switch (user?.role) {
      case 'ORGANIZER': return '/organizer/settings';
      case 'ADMIN': return '/admin/settings';
      case 'SPONSOR': return '/sponsor/settings';
      case 'EXHIBITOR': return '/exhibitor/settings';
      case 'ATTENDEE':
      default: return '/app/settings';
    }
  };

  const settingsPath = getSettingsPath();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const validation = validateForm(changePasswordSchema, {
      currentPassword,
      newPassword,
      confirmPassword,
    });

    if (!validation.success) {
      const firstError =
        validation.errors.confirmPassword ||
        validation.errors.newPassword ||
        validation.errors.currentPassword ||
        'Please verify your password inputs.';
      setErrorMsg(firstError);
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.auth.changePassword({ currentPassword, newPassword, confirmPassword });
      setSuccessMsg(res.message || 'Your password has been changed successfully! Redirecting...');
      if (refreshUser) await refreshUser();

      setTimeout(() => {
        if (isForcedChange) {
          navigate('/app', { replace: true });
        } else {
          navigate(settingsPath, {
            state: {
              successMessage:
                'Your password has been changed successfully. A confirmation email has been sent to your address.',
            },
          });
        }
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to change password. Please verify your current password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-8 space-y-6">
      {!isForcedChange && (
        <div>
          <Link to={settingsPath} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#63474D] hover:underline">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Settings</span>
          </Link>
        </div>
      )}

      {isForcedChange && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3 text-amber-900 shadow-xs animate-fade-in">
          <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs leading-relaxed">
            <p className="font-bold text-sm text-amber-950">Action Required: Set Your Permanent Password</p>
            <p className="text-amber-800">
              Welcome to Sheeba! For your account security, you must replace your temporary initial password with a permanent, secure password before accessing your event passes and community dashboard.
            </p>
          </div>
        </div>
      )}

      <div className="space-y-1">
        <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[#63474D]/10 text-[#63474D] mb-2">
          <KeyRound className="w-5 h-5" />
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#2D1F23] tracking-tight">
          {isForcedChange ? 'Set Your New Password' : 'Change Password'}
        </h1>
        <p className="text-xs sm:text-sm text-[#756366] leading-relaxed">
          Update your account password below. Once changed, a confirmation email will be delivered to{' '}
          <span className="font-semibold text-[#2D1F23]">{user?.email || 'your email'}</span>.
        </p>
      </div>

      <div className="bg-white border border-[#E8DDD7] rounded-3xl p-6 sm:p-7 shadow-sm space-y-5">
        {errorMsg && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs sm:text-sm text-red-700 animate-fadeIn">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <p className="flex-1 font-medium">{errorMsg}</p>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-2.5 text-xs sm:text-sm text-emerald-800 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <p className="flex-1 font-medium">{successMsg}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <PasswordInputField
            label="Current Password"
            value={currentPassword}
            onChange={setCurrentPassword}
            show={showCurrentPassword}
            onToggleShow={() => setShowCurrentPassword(!showCurrentPassword)}
            placeholder="Enter current password"
            toggleLabel="Toggle current password visibility"
            icon={<Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />}
            autoFocus
          />

          <PasswordInputField
            label="New Password"
            value={newPassword}
            onChange={setNewPassword}
            show={showNewPassword}
            onToggleShow={() => setShowNewPassword(!showNewPassword)}
            placeholder="••••••••"
            toggleLabel="Toggle new password visibility"
            icon={<ShieldCheck className="w-4 h-4 text-gray-400 absolute left-3 top-3" />}
            minLength={6}
            helperText="Must be at least 6 characters long."
          />

          <PasswordInputField
            label="Confirm New Password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            show={showConfirmPassword}
            onToggleShow={() => setShowConfirmPassword(!showConfirmPassword)}
            placeholder="••••••••"
            toggleLabel="Toggle confirm password visibility"
            icon={<ShieldCheck className="w-4 h-4 text-gray-400 absolute left-3 top-3" />}
            minLength={6}
          />

          <div className="pt-2">
            <Button type="submit" variant="primary" fullWidth isLoading={isLoading} className="py-2.5 text-xs sm:text-sm font-bold rounded-xl shadow-xs">
              Change Password
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

import React from 'react';
import { Lock, User, Eye, EyeOff } from 'lucide-react';
import { Button } from '../../ui/Button';
import type { UserRole } from '../../../types/user';
import { formatPhoneInput } from '../../../utils/phone';

interface ContactFieldsProps {
  selectedRole: UserRole;
  fullName: string;
  setFullName: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
}

export const RegisterContactFields: React.FC<ContactFieldsProps> = ({
  selectedRole,
  fullName,
  setFullName,
  email,
  setEmail,
  phone,
  setPhone,
}) => (
  <>
    <div>
      <label htmlFor="reg-fullname" className="block text-xs font-semibold text-[#2D1F23] mb-1 cursor-pointer">
        Full Name <span className="text-red-500">*</span>
      </label>
      <div className="relative">
        <User className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#756366] pointer-events-none select-none" />
        <input
          id="reg-fullname"
          name="fullName"
          type="text"
          required
          tabIndex={1}
          placeholder="e.g. Abebe Kebede"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full pl-9 pr-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs sm:text-sm text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] focus:bg-white transition-all"
        />
      </div>
    </div>

    <div>
      <label htmlFor="reg-email" className="block text-xs font-semibold text-[#2D1F23] mb-1 cursor-pointer">
        Email Address <span className="text-red-500">*</span>
      </label>
      <div className="relative">
        <img
          src="/mail-icon.webp"
          alt="Email"
          className="w-3.5 h-3.5 object-contain absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none select-none"
        />
        <input
          id="reg-email"
          name="email"
          type="email"
          required
          tabIndex={2}
          placeholder="name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full pl-9 pr-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs sm:text-sm text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] focus:bg-white transition-all"
        />
      </div>
    </div>

    <div>
      <label htmlFor="reg-phone" className="block text-xs font-semibold text-[#2D1F23] mb-1 cursor-pointer">
        Phone Number {selectedRole === 'ORGANIZER' ? <span className="text-red-500">*</span> : <span className="text-[#756366] font-normal">(Optional)</span>}
      </label>
      <div className="relative">
        <img
          src="/phone-icon.webp"
          alt="Phone"
          className="w-3.5 h-3.5 object-contain absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none select-none"
        />
        <input
          id="reg-phone"
          name="phone"
          type="tel"
          required={selectedRole === 'ORGANIZER'}
          tabIndex={3}
          maxLength={10}
          placeholder="0912345678"
          value={phone}
          onChange={(e) => setPhone(formatPhoneInput(e.target.value))}
          className="w-full pl-9 pr-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs sm:text-sm text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] focus:bg-white transition-all"
        />
      </div>
    </div>
  </>
);

interface PasswordFieldsProps {
  selectedRole: UserRole;
  password: string;
  setPassword: (v: string) => void;
  confirmPassword: string;
  setConfirmPassword: (v: string) => void;
  showPassword: boolean;
  setShowPassword: (v: boolean) => void;
  showConfirmPassword: boolean;
  setShowConfirmPassword: (v: boolean) => void;
  isLoading: boolean;
}

export const RegisterPasswordAndSubmit: React.FC<PasswordFieldsProps> = ({
  selectedRole,
  password,
  setPassword,
  confirmPassword,
  setConfirmPassword,
  showPassword,
  setShowPassword,
  showConfirmPassword,
  setShowConfirmPassword,
  isLoading,
}) => (
  <>
    <div>
      <label htmlFor="reg-password" className="block text-xs font-semibold text-[#2D1F23] mb-1 cursor-pointer">
        Password <span className="text-red-500">*</span>
      </label>
      <div className="relative">
        <Lock className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#756366] pointer-events-none select-none" />
        <input
          id="reg-password"
          name="password"
          type={showPassword ? 'text' : 'password'}
          required
          tabIndex={4}
          minLength={6}
          placeholder="Minimum 6 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full pl-9 pr-10 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs sm:text-sm text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] focus:bg-white transition-all"
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#756366] hover:text-[#2D1F23] transition-colors p-1 focus:outline-none cursor-pointer"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          title={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>

    <div>
      <label htmlFor="reg-confirm-password" className="block text-xs font-semibold text-[#2D1F23] mb-1 cursor-pointer">
        Confirm Password <span className="text-red-500">*</span>
      </label>
      <div className="relative">
        <Lock className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#756366] pointer-events-none select-none" />
        <input
          id="reg-confirm-password"
          name="confirmPassword"
          type={showConfirmPassword ? 'text' : 'password'}
          required
          tabIndex={5}
          minLength={6}
          placeholder="Re-enter your password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full pl-9 pr-10 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs sm:text-sm text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] focus:bg-white transition-all"
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#756366] hover:text-[#2D1F23] transition-colors p-1 focus:outline-none cursor-pointer"
          aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
          title={showConfirmPassword ? 'Hide password' : 'Show password'}
        >
          {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>

    <Button
      type="submit"
      fullWidth
      variant="primary"
      isLoading={isLoading}
      className="mt-2 py-2.5 text-xs sm:text-sm font-bold rounded-xl shadow-xs hover:shadow-sm transition-all cursor-pointer"
    >
      {selectedRole === 'ORGANIZER'
        ? 'Submit Organizer Application'
        : 'Register as Attendee'}
    </Button>
  </>
);

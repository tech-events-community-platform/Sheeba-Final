import React from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface PasswordInputFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  show: boolean;
  onToggleShow: () => void;
  placeholder: string;
  toggleLabel: string;
  icon: React.ReactNode;
  autoFocus?: boolean;
  minLength?: number;
  helperText?: string;
}

export const PasswordInputField: React.FC<PasswordInputFieldProps> = ({
  label,
  value,
  onChange,
  show,
  onToggleShow,
  placeholder,
  toggleLabel,
  icon,
  autoFocus,
  minLength,
  helperText,
}) => (
  <div>
    <label className="block text-xs font-bold text-[#2D1F23] mb-1.5">{label}</label>
    <div className="relative">
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required
        autoFocus={autoFocus}
        minLength={minLength}
        className="w-full pl-10 pr-10 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs sm:text-sm text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
      />
      {icon}
      <button
        type="button"
        onClick={onToggleShow}
        className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 cursor-pointer"
        aria-label={toggleLabel}
      >
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
    {helperText && <p className="text-[11px] text-[#756366] mt-1">{helperText}</p>}
  </div>
);

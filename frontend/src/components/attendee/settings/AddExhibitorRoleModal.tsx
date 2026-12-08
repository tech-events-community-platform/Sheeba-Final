import React from 'react';
import { Store, X } from 'lucide-react';
import { Button } from '../../ui/Button';
import { formatPhoneInput } from '../../../utils/phone';

interface AddExhibitorRoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  hasPassword: boolean;
  exhibitorCompanyName: string;
  setExhibitorCompanyName: (v: string) => void;
  exhibitorCategory: string;
  setExhibitorCategory: (v: string) => void;
  exhibitorPhone: string;
  setExhibitorPhone: (v: string) => void;
  exhibitorPassword: string;
  setExhibitorPassword: (v: string) => void;
  isAddingExhibitor: boolean;
  addExhibitorError: string | null;
  addExhibitorSuccess: string | null;
  onSubmit: (e: React.FormEvent) => void;
}

export const AddExhibitorRoleModal: React.FC<AddExhibitorRoleModalProps> = ({
  isOpen,
  onClose,
  hasPassword,
  exhibitorCompanyName,
  setExhibitorCompanyName,
  exhibitorCategory,
  setExhibitorCategory,
  exhibitorPhone,
  setExhibitorPhone,
  exhibitorPassword,
  setExhibitorPassword,
  isAddingExhibitor,
  addExhibitorError,
  addExhibitorSuccess,
  onSubmit,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
      />
      <div className="relative bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#E8DDD7] z-10 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#E8DDD7]">
          <div className="flex items-center gap-2">
            <Store className="w-5 h-5 text-[#63474D]" />
            <h3 className="font-serif font-bold text-base text-[#2D1F23]">
              Activate Exhibitor Role
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[#756366] leading-relaxed">
          Add the Exhibitor capability to your account. Your attendee profile and ticket passes will remain completely intact.
        </p>

        {addExhibitorError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
            {addExhibitorError}
          </div>
        )}
        {addExhibitorSuccess && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-xl text-xs text-green-700">
            {addExhibitorSuccess}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">
              Company / Organization Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Acme Tech Solutions"
              value={exhibitorCompanyName}
              onChange={(e) => setExhibitorCompanyName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">
              Industry Category *
            </label>
            <select
              value={exhibitorCategory}
              onChange={(e) => setExhibitorCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
            >
              <option value="Tech & Software">Tech &amp; Software</option>
              <option value="AI & Robotics">AI &amp; Robotics</option>
              <option value="Fintech & Banking">Fintech &amp; Banking</option>
              <option value="Education & Training">Education &amp; Training</option>
              <option value="Retail & Hardware">Retail &amp; Hardware</option>
              <option value="Creative Agency & Media">Creative Agency &amp; Media</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">
              Company Contact Phone
            </label>
            <input
              type="tel"
              maxLength={10}
              placeholder="0912345678"
              value={exhibitorPhone}
              onChange={(e) => setExhibitorPhone(formatPhoneInput(e.target.value))}
              className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
            />
          </div>

          {hasPassword ? (
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">
                Account Password *
              </label>
              <input
                type="password"
                required
                placeholder="Enter your existing account password"
                value={exhibitorPassword}
                onChange={(e) => setExhibitorPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
              />
              <p className="text-[10px] text-gray-500 mt-1">
                Confirm with your password to activate the Exhibitor role.
              </p>
            </div>
          ) : (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
              You are signed in via Google OAuth. Confirm below to activate your Exhibitor role without a password.
            </div>
          )}

          <div className="flex items-center gap-2 pt-2">
            <Button
              type="submit"
              fullWidth
              variant="primary"
              size="sm"
              disabled={isAddingExhibitor}
            >
              {isAddingExhibitor ? 'Activating...' : 'Activate Exhibitor Role'}
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

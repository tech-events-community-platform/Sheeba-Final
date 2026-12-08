import React from 'react';
import { AlertCircle, Briefcase, Lock, X } from 'lucide-react';
import { Button } from '../../ui/Button';

interface SwitchWorkspaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetSwitchRole: 'ORGANIZER' | 'EXHIBITOR';
  hasPassword: boolean;
  switchPassword: string;
  setSwitchPassword: (v: string) => void;
  isSwitching: boolean;
  switchError: string | null;
  onSubmit: (e: React.FormEvent) => void;
}

export const SwitchWorkspaceModal: React.FC<SwitchWorkspaceModalProps> = ({
  isOpen,
  onClose,
  targetSwitchRole,
  hasPassword,
  switchPassword,
  setSwitchPassword,
  isSwitching,
  switchError,
  onSubmit,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
      />
      <div className="relative bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-[#E8DDD7] z-10 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#E8DDD7]">
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-[#63474D]" />
            <h3 className="font-serif font-bold text-base text-[#2D1F23]">
              {targetSwitchRole === 'EXHIBITOR' ? 'Exhibitor Workspace' : 'Organizer Workspace'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[#756366] leading-relaxed">
          {!hasPassword
            ? 'Launch your approved Organizer Workspace.'
            : 'Enter your account password to securely authenticate and launch your Organizer Workspace.'}
        </p>

        {switchError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{switchError}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-3.5">
          {hasPassword && (
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">
                Account Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#756366]" />
                <input
                  type="password"
                  required
                  autoFocus
                  placeholder="••••••••"
                  value={switchPassword}
                  onChange={(e) => setSwitchPassword(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 pt-1">
            <Button type="submit" fullWidth variant="primary" size="sm" disabled={isSwitching}>
              {isSwitching
                ? 'Authenticating...'
                : !hasPassword
                ? 'Launch Workspace'
                : 'Authenticate & Enter'}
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

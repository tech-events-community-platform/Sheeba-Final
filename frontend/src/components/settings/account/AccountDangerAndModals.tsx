import React from 'react';
import { AlertCircle, AlertTriangle, ChevronDown, LogOut, Trash2 } from 'lucide-react';
import { Button } from '../../ui/Button';
import { SwitchToAttendeeModal } from './SwitchToAttendeeModal';

interface AccountDangerAndModalsProps {
  isSponsor: boolean;
  isAdmin: boolean;
  isDangerZoneOpen: boolean;
  setIsDangerZoneOpen: (v: boolean) => void;
  deleteError: string | null;
  setDeleteError: (v: string | null) => void;
  showDeleteConfirm: boolean;
  setShowDeleteConfirm: (v: boolean) => void;
  showSwitchModal: boolean;
  setShowSwitchModal: (v: boolean) => void;
  switchPassword: string;
  setSwitchPassword: (v: string) => void;
  isSwitching: boolean;
  switchError: string | null;
  onLogout: () => void;
  onDeleteAccount: () => void;
  onSwitchToAttendee: (e: React.FormEvent) => void;
}

export const AccountDangerAndModals: React.FC<AccountDangerAndModalsProps> = ({
  isSponsor,
  isAdmin,
  isDangerZoneOpen,
  setIsDangerZoneOpen,
  deleteError,
  setDeleteError,
  showDeleteConfirm,
  setShowDeleteConfirm,
  showSwitchModal,
  setShowSwitchModal,
  switchPassword,
  setSwitchPassword,
  isSwitching,
  switchError,
  onLogout,
  onDeleteAccount,
  onSwitchToAttendee,
}) => (
  <>
    <div className="pt-6 border-t border-red-200/80 space-y-4 max-w-3xl">
      <button
        type="button"
        onClick={() => setIsDangerZoneOpen(!isDangerZoneOpen)}
        className="w-full flex items-center justify-between text-left group cursor-pointer py-1"
      >
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
          <div>
            <h2 className="font-serif font-bold text-base text-red-900 group-hover:text-red-700 transition-colors">
              Danger Zone
            </h2>
            <p className="text-xs text-[#756366]">
              Manage session logout or perform permanent account deletion.
            </p>
          </div>
        </div>
        <ChevronDown
          className={`w-5 h-5 text-red-700 transition-transform duration-200 ${
            isDangerZoneOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isDangerZoneOpen && (
        <div className="space-y-4 pt-1 animate-fade-in">
          {deleteError && (
            <div className="p-3.5 bg-red-100/80 border border-red-300 rounded-2xl text-xs text-red-900 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
              <span>{deleteError}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onLogout}
              icon={<LogOut className="w-4 h-4 text-[#63474D]" />}
            >
              Log Out
            </Button>

            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => {
                setDeleteError(null);
                setShowDeleteConfirm(true);
              }}
              icon={<Trash2 className="w-4 h-4" />}
            >
              Do an account deletion
            </Button>
          </div>
        </div>
      )}
    </div>

    {showDeleteConfirm && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
        <div className="relative bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-red-200 space-y-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-red-100 text-red-600 rounded-2xl shrink-0">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-serif font-bold text-lg text-red-900">Are you sure?</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                {isSponsor
                  ? 'This action is permanent. This will permanently erase your sponsor profile and preferences. Deletion is blocked if you have active sponsorship deals.'
                  : isAdmin
                  ? 'Administrative account deletion is restricted. Please contact super-admin for permission.'
                  : 'This action is permanent. This will permanently erase your organizer profile and data. Deletion is blocked if you have ongoing or upcoming events.'}
              </p>
            </div>
          </div>

          {deleteError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{deleteError}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setShowDeleteConfirm(false);
                setDeleteError(null);
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={onDeleteAccount}
              icon={<Trash2 className="w-4 h-4" />}
            >
              Yes, Delete My Account
            </Button>
          </div>
        </div>
      </div>
    )}

    <SwitchToAttendeeModal
      isOpen={showSwitchModal}
      onClose={() => setShowSwitchModal(false)}
      switchPassword={switchPassword}
      setSwitchPassword={setSwitchPassword}
      isSwitching={isSwitching}
      switchError={switchError}
      onSubmit={onSwitchToAttendee}
    />
  </>
);

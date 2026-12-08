import React from 'react';
import { Button } from '../../ui/Button';

interface ExhibitorWorkspaceSwitcherProps {
  user: any;
  switchTargetRole: 'ATTENDEE' | 'ORGANIZER';
  showSwitchModal: boolean;
  switchPassword: string;
  isSwitching: boolean;
  switchError: string | null;
  onOpenSwitchModal: (role: 'ATTENDEE' | 'ORGANIZER') => void;
  onCloseSwitchModal: () => void;
  onSwitchPasswordChange: (val: string) => void;
  onConfirmSwitch: (e: React.FormEvent) => void;
}

export const ExhibitorWorkspaceSwitcher: React.FC<ExhibitorWorkspaceSwitcherProps> = ({
  user, switchTargetRole, showSwitchModal, switchPassword, isSwitching, switchError,
  onOpenSwitchModal, onCloseSwitchModal, onSwitchPasswordChange, onConfirmSwitch,
}) => (
  <>
    <div className="bg-white border border-[#E8DDD7] rounded-3xl p-6 sm:p-8 shadow-2xs space-y-5">
      <div>
        <span className="text-[10px] uppercase font-bold text-[#63474D] tracking-wider block">Multi-Role Account</span>
        <h2 className="font-serif font-black text-xl text-[#2D1F23]">Account Roles &amp; Workspaces</h2>
        <p className="text-xs text-gray-500">Switch between your activated workspaces without logging out. One account, one password.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-2xl space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#2D1F23]">Exhibitor</span>
            <span className="text-[10px] font-bold px-2 py-0.5 bg-[#63474D] text-white rounded-full">Current Active</span>
          </div>
          <p className="text-[11px] text-gray-500">Managing booths and leads.</p>
        </div>

        <div className="p-3.5 bg-white border border-[#E8DDD7] rounded-2xl space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#2D1F23]">Attendee</span>
            <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full">Available</span>
          </div>
          <p className="text-[11px] text-gray-500">Events, tickets, and badges.</p>
          <button type="button" onClick={() => onOpenSwitchModal('ATTENDEE')} className="text-[11px] font-bold text-[#63474D] hover:underline block pt-1 cursor-pointer">
            Switch to Workspace →
          </button>
        </div>

        {(user?.isOrganizer || user?.organizerApprovalStatus === 'approved') && (
          <div className="p-3.5 bg-white border border-[#E8DDD7] rounded-2xl space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#2D1F23]">Organizer</span>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full">Available</span>
            </div>
            <p className="text-[11px] text-gray-500">Manage community events.</p>
            <button type="button" onClick={() => onOpenSwitchModal('ORGANIZER')} className="text-[11px] font-bold text-[#63474D] hover:underline block pt-1 cursor-pointer">
              Switch to Workspace →
            </button>
          </div>
        )}
      </div>
    </div>

    {showSwitchModal && (
      <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
        <div onClick={onCloseSwitchModal} className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity" />
        <div className="relative bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-[#E8DDD7] z-10 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#E8DDD7]">
            <h3 className="font-serif font-bold text-base text-[#2D1F23]">
              Switch to {switchTargetRole === 'ORGANIZER' ? 'Organizer' : 'Attendee'} Workspace
            </h3>
            <button type="button" onClick={onCloseSwitchModal} className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100">✕</button>
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">Enter your account password to verify your identity and switch workspace context.</p>
          {switchError && <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">{switchError}</div>}
          <form onSubmit={onConfirmSwitch} className="space-y-3.5">
            {user?.hasPassword !== false && (
              <div>
                <label className="block text-xs font-bold text-[#2D1F23] mb-1">Account Password</label>
                <input type="password" required autoFocus placeholder="••••••••" value={switchPassword} onChange={(e) => onSwitchPasswordChange(e.target.value)} className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
              </div>
            )}
            <div className="flex items-center gap-2 pt-1">
              <Button type="submit" fullWidth variant="primary" size="sm" disabled={isSwitching}>{isSwitching ? 'Switching...' : 'Authenticate & Switch'}</Button>
              <Button type="button" variant="outline" size="sm" onClick={onCloseSwitchModal}>Cancel</Button>
            </div>
          </form>
        </div>
      </div>
    )}
  </>
);

import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Store } from 'lucide-react';
import type { User } from '../../../types/user';

interface ExhibitorRoleSectionProps {
  user: User;
  onLaunchWorkspace: () => void;
  onOpenRegisterModal: () => void;
}

export const ExhibitorRoleSection: React.FC<ExhibitorRoleSectionProps> = ({
  user,
  onLaunchWorkspace,
  onOpenRegisterModal,
}) => (
  <div className="pt-6 border-t border-[#E8DDD7] space-y-4 max-w-2xl">
    <div>
      <h2 className="font-serif font-bold text-base text-[#2D1F23] flex items-center gap-2">
        <Store className="w-4 h-4 text-[#AA767C]" />
        Exhibitor Workspace &amp; Booth Management
      </h2>
      <p className="text-xs text-[#756366] mt-0.5">
        Participate in major events as a company or brand with physical booth space. Add the Exhibitor role to this account without losing your attendee data.
      </p>
    </div>

    {user?.isExhibitor || user?.roles?.includes('EXHIBITOR') ? (
      <div className="p-5 bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-2xl space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Store className="w-5 h-5 text-purple-700 shrink-0" />
            <div>
              <h3 className="text-xs font-bold text-purple-950">Activated Exhibitor Account</h3>
              <p className="text-[11px] text-purple-800">
                {user?.companyName
                  ? `Company: ${user.companyName}`
                  : 'Authorized to book booths and capture visitor leads'}
              </p>
            </div>
          </div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider bg-purple-100 text-purple-800 px-2.5 py-1 rounded-full border border-purple-200">
            Activated
          </span>
        </div>

        <p className="text-xs text-purple-900 leading-relaxed">
          Your Exhibitor Workspace is active. Switch contexts to apply for event booth floor space, track confirmations, and capture badge leads.
        </p>

        <div className="pt-1 flex items-center gap-2">
          <button
            type="button"
            onClick={onLaunchWorkspace}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#63474D] hover:bg-[#4E373C] text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            <Store className="w-4 h-4 text-[#FFA686]" />
            <span>Launch Exhibitor Workspace</span>
          </button>
          <Link
            to="/exhibitor/explore"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#63474D] text-[#63474D] text-xs font-semibold hover:bg-[#63474D]/10 transition-colors"
          >
            <span>Browse Booth Calls</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    ) : (
      <div className="p-5 bg-white border border-[#E8DDD7] rounded-2xl space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-[#2D1F23]">Register as an Exhibitor</h3>
            <p className="text-[11px] text-gray-500">
              Add the Exhibitor capability to your current Sheeba profile. No second account or alternate email required.
            </p>
          </div>
        </div>
        <div className="pt-1">
          <button
            type="button"
            onClick={onOpenRegisterModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#63474D] text-white rounded-xl text-xs font-bold hover:bg-[#523A3F] transition-all cursor-pointer"
          >
            <Store className="w-3.5 h-3.5 text-[#FFA686]" />
            <span>Register as Exhibitor</span>
          </button>
        </div>
      </div>
    )}
  </div>
);

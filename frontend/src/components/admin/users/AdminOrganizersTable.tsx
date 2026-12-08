import React from 'react';
import { Building2, Eye, Trash2, User } from 'lucide-react';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import type { OrganizerRecord, ReviewSubTab } from './adminUserTypes';

interface AdminOrganizersTableProps {
  organizers: OrganizerRecord[];
  isLoading: boolean;
  organizerSubTab: ReviewSubTab;
  actionLoadingId: string | null;
  onOpenReview: (organizer: OrganizerRecord) => void;
  onApprove: (organizerId: string) => void;
  onOpenStatusModal: (organizer: OrganizerRecord) => void;
  onDelete: (organizer: OrganizerRecord) => void;
}

export const AdminOrganizersTable: React.FC<AdminOrganizersTableProps> = ({
  organizers,
  isLoading,
  organizerSubTab,
  actionLoadingId,
  onOpenReview,
  onApprove,
  onOpenStatusModal,
  onDelete,
}) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left text-xs">
      <thead>
        <tr className="bg-[#FAF7F5] border-b border-[#E8DDD7] text-[10px] font-bold uppercase tracking-wider text-[#756366]">
          <th className="py-3 px-4">Organizer / Organization</th>
          <th className="py-3 px-4">Contact</th>
          <th className="py-3 px-4">Events</th>
          <th className="py-3 px-4">Check-ins</th>
          <th className="py-3 px-4">Status</th>
          <th className="py-3 px-4 text-right">Review & Actions</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-[#E8DDD7] text-[#2D1F23]">
        {organizers.length === 0 ? (
          <tr>
            <td colSpan={6} className="py-8 text-center text-xs text-[#756366]">
              {isLoading
                ? 'Loading organizers...'
                : organizerSubTab === 'pending'
                ? 'No pending organizer applications awaiting review.'
                : organizerSubTab === 'approved'
                ? 'No approved organizers found.'
                : 'No rejected or info-requested organizer applications.'}
            </td>
          </tr>
        ) : (
          organizers.map((o) => {
            const isOrg = o.applicantType === 'Organization / Institution' || (!o.applicantType && o.organization);
            return (
              <tr key={o.id} className="hover:bg-[#FAF7F5]/50 transition-colors">
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-3">
                    <div className="shrink-0">
                      {isOrg && o.organizationLogo ? (
                        <img
                          src={o.organizationLogo}
                          alt={`${o.organization} Logo`}
                          className="w-9 h-9 rounded-full object-cover border border-[#E8DDD7] bg-white shadow-xs"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-[#FAF7F5] border border-[#E8DDD7] flex items-center justify-center text-[#63474D]">
                          {isOrg ? <Building2 className="w-4 h-4" /> : <User className="w-4 h-4" />}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-[#2D1F23] truncate">{o.organization || o.name}</div>
                      <div className="text-[11px] text-[#756366] flex items-center gap-1.5 flex-wrap">
                        <span>Lead: {o.name}</span>
                        <span className="text-gray-300">•</span>
                        <span className="text-[10px] font-semibold text-[#63474D] bg-[#FAF7F5] px-1.5 py-0.5 rounded border border-[#E8DDD7]">
                          {o.applicantType || (o.organization ? 'Organization' : 'Individual')}
                        </span>
                      </div>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-4">
                  <div className="text-gray-700">{o.email}</div>
                  {o.phone && <div className="text-[11px] text-[#756366]">{o.phone}</div>}
                </td>
                <td className="py-3.5 px-4">{o.eventsCount}</td>
                <td className="py-3.5 px-4 font-bold text-[#63474D]">{o.totalCheckIns}</td>
                <td className="py-3.5 px-4">
                  <Badge
                    variant={
                      o.approvalStatus === 'approved'
                        ? 'success'
                        : o.approvalStatus === 'pending' || o.approvalStatus === 'more_info_needed'
                        ? 'warning'
                        : 'error'
                    }
                  >
                    {o.approvalStatus === 'pending'
                      ? 'Pending Review'
                      : o.approvalStatus === 'more_info_needed'
                      ? 'More Info Needed'
                      : o.approvalStatus === 'approved'
                      ? 'Active'
                      : 'Rejected'}
                  </Badge>
                </td>
                <td className="py-3.5 px-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onOpenReview(o)}
                      className="text-xs px-2.5 py-1 flex items-center gap-1 border-[#E8DDD7] text-[#63474D] hover:bg-[#FAF7F5]"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Review
                    </Button>
                    {o.approvalStatus === 'pending' || o.approvalStatus === 'more_info_needed' ? (
                      <Button
                        size="sm"
                        variant="primary"
                        isLoading={actionLoadingId === o.id}
                        onClick={() => onApprove(o.id)}
                        className="text-xs px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                      >
                        Approve
                      </Button>
                    ) : (
                      <button
                        onClick={() => onOpenStatusModal(o)}
                        className="text-xs font-semibold text-[#63474D] hover:underline px-1 py-1"
                      >
                        {o.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDelete(o)}
                      className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      title="Delete Organizer Account"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  </div>
);

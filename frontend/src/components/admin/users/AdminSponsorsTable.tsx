import React from 'react';
import { Building2, ExternalLink, Eye, Trash2 } from 'lucide-react';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import type { ReviewSubTab, SponsorRecord } from './adminUserTypes';

interface AdminSponsorsTableProps {
  sponsors: SponsorRecord[];
  isLoading: boolean;
  sponsorSubTab: ReviewSubTab;
  actionLoadingId: string | null;
  onOpenReview: (sponsor: SponsorRecord) => void;
  onApprove: (sponsorId: string) => void;
  onReject: (sponsorId: string) => void;
  onDelete: (sponsor: SponsorRecord) => void;
}

export const AdminSponsorsTable: React.FC<AdminSponsorsTableProps> = ({
  sponsors,
  isLoading,
  sponsorSubTab,
  actionLoadingId,
  onOpenReview,
  onApprove,
  onReject,
  onDelete,
}) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left text-xs">
      <thead>
        <tr className="bg-[#FAF7F5] border-b border-[#E8DDD7] text-[10px] font-bold uppercase tracking-wider text-[#756366]">
          <th className="py-3 px-4">Company & Representative</th>
          <th className="py-3 px-4">Work Email & Phone</th>
          <th className="py-3 px-4">Industry Category</th>
          <th className="py-3 px-4">Website</th>
          <th className="py-3 px-4">Status</th>
          <th className="py-3 px-4 text-right">Approval Actions</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-[#E8DDD7] text-[#2D1F23]">
        {sponsors.length === 0 ? (
          <tr>
            <td colSpan={6} className="py-8 text-center text-xs text-[#756366]">
              {isLoading
                ? 'Loading corporate sponsors...'
                : sponsorSubTab === 'pending'
                ? 'No pending corporate sponsors awaiting review.'
                : sponsorSubTab === 'approved'
                ? 'No approved corporate sponsors found.'
                : 'No rejected corporate sponsors.'}
            </td>
          </tr>
        ) : (
          sponsors.map((s) => (
            <tr key={s.id} className="hover:bg-[#FAF7F5]/50 transition-colors">
              <td className="py-3.5 px-4">
                <div className="font-bold text-[#2D1F23] flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#63474D]" />
                  <span>{s.companyName}</span>
                </div>
                <div className="text-[11px] text-[#756366]">Lead: {s.name}</div>
              </td>
              <td className="py-3.5 px-4">
                <div className="text-gray-700">{s.email}</div>
                {s.phone && <div className="text-[11px] text-[#756366]">{s.phone}</div>}
              </td>
              <td className="py-3.5 px-4">
                <span className="inline-block px-2.5 py-1 rounded-full bg-[#FAF7F5] border border-[#E8DDD7] text-[11px] font-semibold text-[#63474D]">
                  {s.industryCategory}
                </span>
              </td>
              <td className="py-3.5 px-4">
                {s.website ? (
                  <a
                    href={s.website.startsWith('http') ? s.website : `https://${s.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-[#63474D] font-medium hover:underline"
                  >
                    <span>Visit</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span className="text-gray-400">—</span>
                )}
              </td>
              <td className="py-3.5 px-4">
                <Badge variant={s.approvalStatus === 'approved' ? 'success' : s.approvalStatus === 'pending' ? 'warning' : 'error'}>
                  {s.approvalStatus === 'pending' ? 'Pending Review' : s.approvalStatus}
                </Badge>
              </td>
              <td className="py-3.5 px-4 text-right">
                <div className="flex items-center justify-end gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onOpenReview(s)}
                    className="text-xs px-2.5 py-1 flex items-center gap-1 border-[#E8DDD7] text-[#63474D] hover:bg-[#FAF7F5]"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Review
                  </Button>
                  {s.approvalStatus === 'pending' ? (
                    <>
                      <Button
                        size="sm"
                        variant="accent"
                        isLoading={actionLoadingId === s.id}
                        onClick={() => onApprove(s.id)}
                        className="text-xs px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                      >
                        Approve
                      </Button>
                      <button
                        type="button"
                        onClick={() => onReject(s.id)}
                        className="text-xs font-semibold text-red-600 hover:text-red-700 hover:underline px-2 py-1"
                      >
                        Reject
                      </button>
                    </>
                  ) : (
                    <span className="text-xs font-semibold text-gray-500 pl-1">
                      {s.approvalStatus === 'approved' ? 'Verified' : 'Archived'}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onDelete(s)}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    title="Delete Sponsor Account"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
);

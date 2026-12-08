import React from 'react';
import { Bookmark, CheckCircle2, Clock, XCircle } from 'lucide-react';
import type { SponsorshipDealStatus } from '../../../types/sponsorship';

export const DealStatusBadge: React.FC<{ status: SponsorshipDealStatus }> = ({ status }) => {
  switch (status) {
    case 'PENDING':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
          <Clock className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
          Under Admin Review
        </span>
      );
    case 'APPROVED':
    case 'DEAL_ACCEPTED':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          Deal Accepted ✓
        </span>
      );
    case 'WITHDRAWN':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-stone-100 text-stone-600 border border-stone-200">
          Withdrawn
        </span>
      );
    case 'REJECTED':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-900 border border-rose-300">
          <XCircle className="w-3.5 h-3.5 text-rose-600" />
          Declined by Admin
        </span>
      );
    case 'INTERESTED':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-stone-100 text-stone-700 border border-stone-300">
          <Bookmark className="w-3.5 h-3.5 text-stone-500" />
          Saved Interest
        </span>
      );
    case 'DECLINED':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-600 border border-gray-200">
          Archived / Passed
        </span>
      );
    default:
      return (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-gray-100 text-gray-700">
          {status}
        </span>
      );
  }
};

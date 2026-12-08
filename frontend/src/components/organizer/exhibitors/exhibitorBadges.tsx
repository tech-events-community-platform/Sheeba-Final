import React from 'react';
import { Check, Clock, Sparkles, X } from 'lucide-react';
import type { IEventVendor } from '../../../types/exhibitor';

export const VendorSourceBadge: React.FC<{ source: string }> = ({ source }) => {
  if (source === 'applied') {
    return (
      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1 w-max">
        <Sparkles className="w-2.5 h-2.5" />
        <span>Applied via Sheeba</span>
      </span>
    );
  }
  if (source === 'sponsorship') {
    return (
      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200 w-max inline-block">
        Via Sponsorship
      </span>
    );
  }
  return (
    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 w-max inline-block">
      Added Manually
    </span>
  );
};

export const VendorStatusBadge: React.FC<{ status: IEventVendor['status'] }> = ({ status }) => {
  if (status === 'pending') {
    return (
      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1 w-max">
        <Clock className="w-2.5 h-2.5 text-amber-600" />
        <span>Interested</span>
      </span>
    );
  }
  if (status === 'confirmed' || status === 'accepted_awaiting_payment') {
    return (
      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1 w-max">
        <Check className="w-2.5 h-2.5 text-emerald-600" />
        <span>Dealt</span>
      </span>
    );
  }
  if (status === 'rejected') {
    return (
      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800 border border-red-200 flex items-center gap-1 w-max">
        <X className="w-2.5 h-2.5 text-red-600" />
        <span>Rejected</span>
      </span>
    );
  }
  return (
    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-700 capitalize w-max inline-block">
      {status}
    </span>
  );
};

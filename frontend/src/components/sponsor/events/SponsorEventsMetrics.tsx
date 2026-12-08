import React from 'react';
import { CheckCircle2, Clock, ShieldCheck, Users } from 'lucide-react';

interface SponsorEventsMetricsProps {
  sharingGrantedCount: number;
  activeDealsCount: number;
  pendingCount: number;
  totalCheckedIn: number;
}

export const SponsorEventsMetrics: React.FC<SponsorEventsMetricsProps> = ({
  sharingGrantedCount,
  activeDealsCount,
  pendingCount,
  totalCheckedIn,
}) => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
    <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs flex items-center gap-4">
      <ShieldCheck className="w-8 h-8 text-emerald-600 shrink-0" />
      <div>
        <p className="text-xs uppercase tracking-wider font-bold text-gray-400">
          Attendee Access Granted
        </p>
        <h3 className="font-serif font-bold text-2xl text-stone-900">{sharingGrantedCount}</h3>
        <p className="text-[11px] text-gray-500">Live attendee access enabled</p>
      </div>
    </div>

    <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs flex items-center gap-4">
      <CheckCircle2 className="w-8 h-8 text-[#63474D] shrink-0" />
      <div>
        <p className="text-xs uppercase tracking-wider font-bold text-gray-400">Deals Accepted</p>
        <h3 className="font-serif font-bold text-2xl text-stone-900">{activeDealsCount}</h3>
        <p className="text-[11px] text-gray-500">Formalized partnerships</p>
      </div>
    </div>

    <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs flex items-center gap-4">
      <Clock className="w-8 h-8 text-amber-600 shrink-0" />
      <div>
        <p className="text-xs uppercase tracking-wider font-bold text-gray-400">Pending Review</p>
        <h3 className="font-serif font-bold text-2xl text-stone-900">{pendingCount}</h3>
        <p className="text-[11px] text-gray-500">Under organizer review</p>
      </div>
    </div>

    <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs flex items-center gap-4">
      <Users className="w-8 h-8 text-blue-600 shrink-0" />
      <div>
        <p className="text-xs uppercase tracking-wider font-bold text-gray-400">
          Verified Checked-In
        </p>
        <h3 className="font-serif font-bold text-2xl text-stone-900">{totalCheckedIn}</h3>
        <p className="text-[11px] text-gray-500">Across active deals</p>
      </div>
    </div>
  </div>
);

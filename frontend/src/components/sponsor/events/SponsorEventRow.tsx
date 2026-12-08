import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Handshake,
  ShieldCheck,
  Sliders,
  Users,
  XCircle,
} from 'lucide-react';
import type { ISponsorEventItem } from '../../../types/sponsorship';
import { getOrganizerInitials, getPackageBadgeClasses } from './sponsorEventUtils';

interface SponsorEventRowProps {
  item: ISponsorEventItem;
  actionLoadingDealId: string | null;
  onOpenAttendees: (item: ISponsorEventItem) => void;
  onOpenQuestionnaire: (item: ISponsorEventItem) => void;
  onWithdraw: (item: ISponsorEventItem) => void;
  onReExpressInterest: (item: ISponsorEventItem) => void;
}

export const SponsorEventRow: React.FC<SponsorEventRowProps> = ({
  item,
  actionLoadingDealId,
  onOpenAttendees,
  onOpenQuestionnaire,
  onWithdraw,
  onReExpressInterest,
}) => {
  const isDealt = item.deal_status === 'DEAL_ACCEPTED';
  const isInterested = item.deal_status === 'INTERESTED';
  const isDeclined = item.deal_status === 'DECLINED' || item.deal_status === 'REJECTED';
  const isWithdrawn = item.deal_status === 'WITHDRAWN';
  const isSharingActive = isDealt && item.allow_attendee_sharing;
  const pkgBadge = getPackageBadgeClasses(item.package_name);

  return (
    <div className="p-5 sm:p-6 hover:bg-stone-50/50 transition-colors grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
      {/* Column 1: Sponsored Event Details */}
      <div className="md:col-span-5 flex items-start gap-3.5 min-w-0">
        {item.organizer?.avatar_url ? (
          <img
            src={item.organizer.avatar_url}
            alt={item.organizer.name}
            className="w-11 h-11 rounded-full object-cover border border-stone-200 shrink-0"
          />
        ) : (
          <div className="w-11 h-11 rounded-full bg-[#63474D]/10 text-[#63474D] font-bold text-xs flex items-center justify-center shrink-0 border border-[#63474D]/20">
            {getOrganizerInitials(item.organizer?.name)}
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h4 className="font-serif font-bold text-sm sm:text-base text-gray-900 truncate">
              {item.event_title}
            </h4>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
            <span className="flex items-center gap-1">
              <img src="/calendar.webp" alt="Date" className="w-3 h-3 object-contain shrink-0" />
              <span>{item.expected_date || 'Date TBD'}</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 truncate max-w-[150px]">
              <img src="/location.webp" alt="Location" className="w-3 h-3 object-contain shrink-0" />
              <span className="truncate">{item.location || 'Location TBD'}</span>
            </span>
          </div>

          <div className="text-[11px] text-gray-500 flex items-center gap-1 truncate">
            <Building2 className="w-3 h-3 text-[#AA767C] shrink-0" />
            <span>
              Organizer:{' '}
              <strong className="text-gray-700">{item.organizer?.name || 'Organizer'}</strong>
              {item.organizer?.organization && ` (${item.organizer.organization})`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {isDealt && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                Deal Accepted
              </span>
            )}
            {isInterested && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                <Clock className="w-3 h-3 text-amber-600" />
                Pending Review
              </span>
            )}
            {isDeclined && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-800 border border-red-200">
                <XCircle className="w-3 h-3 text-red-500" />
                Declined
              </span>
            )}
            {isWithdrawn && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 border border-stone-200">
                Withdrawn
              </span>
            )}
            {isSharingActive && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                Attendee Sharing Active
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Column 2: Sponsorship Package */}
      <div className="md:col-span-4">
        <div className={`p-3 rounded-2xl ${pkgBadge.container}`}>
          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Pledged Tier</p>
          <p className={`text-xs font-bold ${pkgBadge.nameText} truncate mt-0.5`}>
            {item.package_name || 'Standard Sponsorship'}
          </p>
          {item.pledged_amount ? (
            <p className={`text-sm font-bold ${pkgBadge.amountText} mt-0.5`}>
              {item.pledged_amount.toLocaleString()} {item.currency || 'ETB'}
            </p>
          ) : null}
        </div>
      </div>

      {/* Column 3: Access & Actions */}
      <div className="md:col-span-3 flex flex-wrap items-center justify-start md:justify-end gap-2">
        {isSharingActive && (
          <button
            type="button"
            onClick={() => onOpenAttendees(item)}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs hover:shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
            title="View checked-in attendees for this event"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Attendees ({item.checked_in_count || 0})</span>
          </button>
        )}

        {isDealt && (
          <button
            type="button"
            onClick={() => onOpenQuestionnaire(item)}
            className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            title="Configure custom survey questions"
          >
            <Sliders className="w-3.5 h-3.5 text-stone-600" />
            <span>Survey</span>
          </button>
        )}

        {isInterested && (
          <button
            type="button"
            disabled={actionLoadingDealId === item.deal_id}
            onClick={() => onWithdraw(item)}
            className="px-3 py-1.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-100 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
            title="Withdraw your interest in this event"
          >
            Withdraw
          </button>
        )}

        {(isDeclined || isWithdrawn) && (
          <button
            type="button"
            disabled={actionLoadingDealId === item.deal_id}
            onClick={() => onReExpressInterest(item)}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
            title="Re-express interest"
          >
            <Handshake className="w-3.5 h-3.5" />
            <span>Interested</span>
          </button>
        )}

        <Link
          to={`/sponsor/applications/${item.application_id}`}
          className="p-2 rounded-xl border border-stone-200 text-stone-600 hover:text-stone-900 hover:bg-stone-100 text-xs transition-colors"
          title="View full event pitch details"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};

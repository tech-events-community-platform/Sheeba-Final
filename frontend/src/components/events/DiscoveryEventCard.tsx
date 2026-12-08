import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Share2,
  Ticket as TicketIcon,
} from 'lucide-react';
import type { Event } from '../../types/event';

interface Props {
  event: Event;
  isRegistered: boolean;
  isAuthenticated: boolean;
  copiedId: string | null;
  onRegisterClick: (event: Event) => void;
  onCopyLink: (token: string, e: React.MouseEvent) => void;
}

export const DiscoveryEventCard: React.FC<Props> = ({
  event: evt,
  isRegistered,
  isAuthenticated,
  copiedId,
  onRegisterClick,
  onCopyLink,
}) => {
  const isFull = evt.isFull || evt.registeredCount >= evt.capacity;
  const poster =
    evt.posterImageUrl ||
    evt.bannerUrl ||
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80';

  return (
    <div className="group relative bg-[#2D1F23] rounded-2xl border border-[#E8DDD7] hover:border-[#AA767C] overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 min-h-[350px] sm:min-h-[370px] flex flex-col justify-between">
      <img
        src={poster}
        alt={evt.title}
        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
      />
      <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/40 to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-black/95 via-black/65 to-transparent pointer-events-none" />

      <div className="relative z-10 p-4 sm:p-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-black/60 backdrop-blur-md text-white border border-white/20">
            {evt.type || 'Event'}
          </span>

          {isRegistered && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2A7B5F] text-white text-[10px] font-bold shadow-md">
              <CheckCircle2 className="w-3 h-3" />
              <span>Registered</span>
            </span>
          )}
        </div>

        <span
          className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider shadow-sm ${
            evt.isPaid ? 'bg-[#FFA686] text-[#2D1F23]' : 'bg-[#2A7B5F] text-white'
          }`}
        >
          {evt.isPaid ? `${evt.ticketPrice} ETB` : 'FREE'}
        </span>
      </div>

      <div className="relative z-10 p-5 sm:p-6 space-y-2.5">
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#FFA686]">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#FFA686]" />
            <span className="text-white/95">{evt.date}</span>
          </div>
          <span className="text-white/40">•</span>
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#FFA686]" />
            <span className="text-white/95">{evt.startTime || '09:00 AM'}</span>
          </div>
        </div>

        <h3 className="font-serif font-bold text-lg sm:text-xl text-white group-hover:text-[#FFA686] transition-colors leading-snug line-clamp-2">
          {evt.title}
        </h3>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/80">
          <p className="font-medium truncate max-w-[55%]">
            By {evt.organizationName || evt.organizerName || 'Community Lead'}
          </p>
          <div className="flex items-center gap-1 text-[11px] text-white/70 truncate max-w-[42%]">
            <MapPin className="w-3 h-3 text-[#FFA686] shrink-0" />
            <span className="truncate">{evt.location}</span>
          </div>
        </div>

        <div className="pt-1">
          <div className="flex items-center justify-between text-[11px] font-medium text-white/70 mb-1">
            <span>Capacity</span>
            <span>{evt.registeredCount} / {evt.capacity} registered</span>
          </div>
          <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${isFull ? 'bg-red-400' : 'bg-emerald-400'}`}
              style={{
                width: `${Math.min(100, Math.round((evt.registeredCount / Math.max(1, evt.capacity)) * 100))}%`,
              }}
            />
          </div>
        </div>

        <div className="pt-3 border-t border-white/15 flex items-center justify-between gap-3">
          {isRegistered ? (
            <Link
              to={`/app/ticket/${evt.id}`}
              className="px-4 sm:px-5 py-2 bg-white/15 hover:bg-white/25 border border-white/25 rounded-xl text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 backdrop-blur-md transition-colors cursor-pointer"
            >
              <TicketIcon className="w-3.5 h-3.5" />
              <span>View Ticket Pass</span>
            </Link>
          ) : isFull ? (
            <button
              type="button"
              disabled
              className="px-4 sm:px-5 py-2 bg-white/10 rounded-xl text-xs font-bold text-white/40 border border-white/10 cursor-not-allowed"
            >
              Capacity Reached (Sold Out)
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onRegisterClick(evt)}
              className="px-4 sm:px-5 py-2 bg-[#63474D] hover:bg-[#7b5760] text-white border border-[#AA767C]/40 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              <span>{isAuthenticated ? 'Register Now' : 'Sign Up to Register'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={(e) => onCopyLink(evt.shareLinkToken, e)}
            title="Copy Share Link"
            className="p-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-white backdrop-blur-md transition-colors cursor-pointer shrink-0"
          >
            {copiedId === evt.shareLinkToken ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <Share2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

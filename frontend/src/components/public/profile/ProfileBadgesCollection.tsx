import React from 'react';
import { Link } from 'react-router-dom';
import { Award, ExternalLink } from 'lucide-react';
import type { BadgeAward } from '../../../types/attendance';
import { Badge } from '../../ui/Badge';

interface Props {
  badges: BadgeAward[];
}

export const ProfileBadgesCollection: React.FC<Props> = ({ badges }) => (
  <div className="space-y-4">
    <div className="flex items-center justify-between">
      <div>
        <h2 className="font-serif text-xl font-bold text-[#2D1F23]">
          Organizer-Issued Badges ({badges.length})
        </h2>
        <p className="text-xs text-[#756366]">
          Permanent verifiable achievements awarded by event directors.
        </p>
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {badges.map((b) => (
        <Link
          key={b.id}
          to={`/badge/${b.id}`}
          className="bg-white p-5 rounded-2xl border border-[#E8DDD7] hover:border-[#63474D] transition-all shadow-xs space-y-3 group"
        >
          <div className="flex items-start justify-between">
            <Badge
              variant={
                b.badgeCode === 'winner'
                  ? 'accent'
                  : b.badgeCode === 'speaker'
                  ? 'tertiary'
                  : b.badgeCode === 'participant'
                  ? 'secondary'
                  : 'primary'
              }
              icon={<Award className="w-3.5 h-3.5" />}
            >
              {b.badgeLabel}
            </Badge>
            <ExternalLink className="w-4 h-4 text-[#756366] group-hover:text-[#63474D] transition-colors" />
          </div>

          <div>
            <h3 className="font-serif font-bold text-sm text-[#2D1F23] group-hover:text-[#63474D]">
              {b.eventTitle}
            </h3>
            <p className="text-xs font-semibold text-[#AA767C] mt-0.5">Given by {b.issuerName}</p>
          </div>

          <div className="text-[11px] text-[#756366] pt-1 border-t border-[#E8DDD7] flex items-center justify-between">
            <span className="flex items-center gap-1">
              <img src="/calendar.webp" alt="Calendar" className="w-3 h-3 object-contain shrink-0" /> {b.eventDate}
            </span>
            <span className="flex items-center gap-1">
              <img src="/location.webp" alt="Location" className="w-3 h-3 object-contain shrink-0" /> {b.eventLocation.split(',')[0]}
            </span>
          </div>
        </Link>
      ))}
    </div>
  </div>
);

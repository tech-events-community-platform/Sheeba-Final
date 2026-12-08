import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import type { BadgeAward } from '../../types/attendance';
import { BadgesEmptyState, BadgeListRow } from '../../components/attendee/badges/BadgesEmptyAndRow';

export const BadgesPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [badges, setBadges] = useState<BadgeAward[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBadges = async () => {
      setLoading(true);
      try {
        if (user) {
          const userBadges = await api.badges.getAttendeeBadges(user.id);
          setBadges(userBadges || []);
        }
      } catch (err) {
        console.error('Failed to load badges:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBadges();
  }, [user]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-10 px-4 space-y-6">
        <div className="h-10 w-48 bg-gray-200 rounded-xl animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-56 bg-gray-100 rounded-3xl animate-pulse"></div>
          <div className="h-56 bg-gray-100 rounded-3xl animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto py-8 px-4 space-y-8 pb-24">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 border-b border-gray-100 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-serif text-3xl sm:text-4xl font-extrabold text-[#2D1F23]">
              My Badges
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[#756366] font-light mt-1">
            Verifiable digital badges issued by organizers at attended events.
          </p>
        </div>

        {badges.length > 0 && (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
            <img src="/tick.webp" alt="Success" className="w-4 h-4 object-contain shrink-0" />
            <span>{badges.length} Verified Badges Earned</span>
          </div>
        )}
      </div>

      {badges.length === 0 ? (
        <BadgesEmptyState />
      ) : (
        <div className="space-y-3.5">
          {badges.map((b) => (
            <BadgeListRow key={b.id} badge={b} onClick={() => navigate(`/badge/${b.id}`)} />
          ))}
        </div>
      )}
    </div>
  );
};

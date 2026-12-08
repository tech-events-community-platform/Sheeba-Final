import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download, Eye, Lock, ShieldCheck } from 'lucide-react';
import { requestApi } from '../../services/api';
import type { User } from '../../types/user';
import type { BadgeAward } from '../../types/attendance';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { exportProfileCredentialCard } from '../../components/public/profile/exportProfileCard';
import { ProfileBadgesCollection } from '../../components/public/profile/ProfileBadgesCollection';

export const PublicProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [badges, setBadges] = useState<BadgeAward[]>([]);
  const [loading, setLoading] = useState(true);
  const [exportedMsg, setExportedMsg] = useState(false);
  const [isPrivateProfile, setIsPrivateProfile] = useState(false);
  const [isOwnerPreview, setIsOwnerPreview] = useState(false);
  const [privateMessage, setPrivateMessage] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        if (id) {
          const res = await requestApi(`/users/${id}/public`);
          if (res.data) {
            const isPrivate = Boolean(res.data.isPrivate);
            setIsPrivateProfile(isPrivate);
            setIsOwnerPreview(Boolean(res.data.isOwnerPreview));
            setPrivateMessage(res.data.message || null);
            setProfileUser(res.data.user || res.data);
            setBadges(isPrivate ? [] : res.data.badges || []);
          }
        }
      } catch (e) {
        console.error('Failed to load profile:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);

  const handleExportCard = () => {
    if (profileUser && exportProfileCredentialCard(profileUser, badges)) {
      setExportedMsg(true);
      setTimeout(() => setExportedMsg(false), 4000);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto py-16 px-4 animate-pulse space-y-4">
        <div className="h-44 bg-[#E8DDD7]/50 rounded-3xl"></div>
        <div className="h-64 bg-[#E8DDD7]/50 rounded-3xl"></div>
      </div>
    );
  }

  if (isPrivateProfile && profileUser) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 space-y-6 text-center">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#63474D] hover:underline mb-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
        <div className="bg-white rounded-3xl p-8 border border-[#E8DDD7] shadow-xs space-y-5">
          <div className="w-16 h-16 rounded-full bg-[#FAF7F5] border border-[#E8DDD7] flex items-center justify-center mx-auto text-[#63474D]">
            <Lock className="w-8 h-8 text-[#63474D]" />
          </div>
          <div className="space-y-1">
            <h1 className="font-serif text-2xl font-bold text-[#2D1F23]">{profileUser.name}</h1>
            <div className="inline-flex items-center gap-1 text-xs font-medium text-[#756366]">
              <span>Private Profile</span>
              {profileUser.memberSince && <span>• Member Since {profileUser.memberSince}</span>}
            </div>
          </div>
          <p className="text-sm text-[#756366] max-w-md mx-auto">
            {privateMessage || 'This attendee has configured their profile and credentials to be private.'}
          </p>
        </div>
      </div>
    );
  }

  if (!profileUser) return null;

  const stats = profileUser.stats || {
    meetupsCount: 8,
    workshopsCount: 4,
    hackathonsCount: 2,
    totalEventsAttended: 14,
  };

  return (
    <div className="max-w-3xl mx-auto py-10 px-4 space-y-8 pb-16">
      <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#63474D] hover:underline">
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </Link>

      {isOwnerPreview && (
        <div className="p-4 bg-[#FAF7F5] border border-[#63474D]/30 rounded-2xl flex items-center gap-3 text-xs text-[#63474D]">
          <Eye className="w-4 h-4 shrink-0 text-[#63474D]" />
          <span>
            <strong>Owner Preview:</strong> Your profile visibility is currently set to <strong>Private</strong> in Settings. Only you can view this full credential dossier; anonymous visitors will see a restricted private card.
          </span>
        </div>
      )}

      <div ref={cardRef} className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8DDD7] shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
          <img
            src={profileUser.avatarUrl}
            alt={profileUser.name}
            className="w-24 h-24 rounded-full object-cover border-4 border-[#FFA686]/60 shadow-xs"
          />

          <div className="space-y-2 flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#2D1F23]">{profileUser.name}</h1>
              <Badge variant="primary" icon={<ShieldCheck className="w-3.5 h-3.5" />}>
                Verified Sheba Record
              </Badge>
            </div>

            <p className="text-xs text-[#756366] leading-relaxed max-w-xl">
              {profileUser.bio || 'Active developer & builder in the Ethiopian technology ecosystem.'}
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="text-[11px] text-[#756366]">Member Since {profileUser.memberSince}</span>
              <span className="text-gray-300">•</span>
              <span className="text-[11px] text-[#2A7B5F] font-semibold">Profile Status: Public</span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E8DDD7] grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { title: 'Total Turnout', count: stats.totalEventsAttended, unit: 'Events', color: 'text-[#63474D]' },
            { title: 'Meetups', count: stats.meetupsCount, unit: 'Attended', color: 'text-[#AA767C]' },
            { title: 'Workshops', count: stats.workshopsCount, unit: 'Completed', color: 'text-[#D6A184]' },
            { title: 'Hackathons', count: stats.hackathonsCount, unit: 'Built', color: 'text-[#FFA686]' },
          ].map((stat) => (
            <div key={stat.title} className="p-3 bg-[#FAF7F5] rounded-2xl border border-[#E8DDD7] text-center">
              <span className="text-[10px] uppercase font-bold text-[#756366]">{stat.title}</span>
              <p className={`font-serif text-2xl font-extrabold ${stat.color}`}>{stat.count}</p>
              <span className="text-[10px] text-[#756366]">{stat.unit}</span>
            </div>
          ))}
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-[#756366]">
            Export this verified profile as a shareable credential card for LinkedIn/Socials.
          </p>
          <Button onClick={handleExportCard} variant="accent" size="sm" icon={<Download className="w-4 h-4" />}>
            Export Branded Card (PNG)
          </Button>
        </div>

        {exportedMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-700 flex items-center gap-2 animate-fade-in">
            <img src="/tick.webp" alt="Success" className="w-4 h-4 object-contain shrink-0" />
            <span>Profile credential image generated and saved to your device.</span>
          </div>
        )}
      </div>

      <ProfileBadgesCollection badges={badges} />
    </div>
  );
};

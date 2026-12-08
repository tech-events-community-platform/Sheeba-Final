import React, { useState, useEffect } from 'react';
import { Download, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import type { Ticket } from '../../types/ticket';
import { StrideMilestoneCard } from '../../components/sections/StrideMilestoneCard';
import { downloadAttendanceRecordJpg } from '../../components/attendee/dashboard/dashboardExportHelpers';
import { AttendanceRecordCard } from '../../components/attendee/dashboard/AttendanceRecordCard';
import { DashboardExportModal } from '../../components/attendee/dashboard/DashboardExportModal';

export const AttendeeDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (user) {
          const userTickets = await api.registration.getAttendeeTickets(user.id);
          setTickets(userTickets);
        }
      } catch (err) {
        console.error('Failed to load attendee data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const userProfession = user?.organization || user?.bio || '';
  const publicShareUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/profile/${user?.id || 'demo'}`
    : 'https://sheeba.events';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(publicShareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-start sm:items-center gap-4 sm:gap-5">
          <img
            src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'}
            alt={user?.name}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-sheeba-purple/30 shadow-xs shrink-0"
          />
          <div className="space-y-1">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-sheeba-dark leading-tight">
              {user?.name || 'Abebe Kebede'}
            </h1>
            {userProfession ? (
              <p className="text-sm sm:text-base text-gray-600 font-light">{userProfession}</p>
            ) : null}
            {user?.bio && (
              <p className="text-xs text-gray-500 font-light max-w-xl leading-relaxed">{user.bio}</p>
            )}
            <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400 font-light pt-0.5">
              <span>{user?.email}</span>
              <span>•</span>
              <span className="text-[#2A7B5F] font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified Attendee
              </span>
              <span>•</span>
              <span>Member since {user?.memberSince || '2026'}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full flex items-center justify-center my-6">
        <svg className="w-full h-1.5 text-[#4f0820]" viewBox="0 0 1000 6" preserveAspectRatio="none">
          <path d="M0,3 Q500,6 1000,3 Q500,0 0,3 Z" fill="currentColor" />
        </svg>
      </div>

      <StrideMilestoneCard compact />

      <div className="space-y-4 pt-1">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-sheeba-dark">
              Event Attendance Record
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 font-light mt-0.5">
              Official verifiable log of participation across Ethiopian developer events, workshops, and hackathons.
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setIsExportOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-gray-300 text-black text-xs sm:text-sm font-semibold hover:bg-gray-50 shadow-2xs transition-all duration-200 cursor-pointer active:scale-98"
            >
              <Download className="w-4 h-4 text-sheeba-pink" />
              <span>Export</span>
            </button>
            <span className="text-[11px] font-semibold text-gray-500 px-0.5">
              {tickets.filter((t) => (t.status as string) === 'Checked in' || (t.status as string) === 'Used').length} verified badges • {tickets.length} total registrations
            </span>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          {loading ? (
            <div className="p-12 text-center text-sm text-gray-400 animate-pulse font-light border border-gray-100 rounded-2xl">
              Loading verified attendance records...
            </div>
          ) : tickets.length === 0 ? (
            <div className="p-12 text-center border border-dashed border-gray-200 rounded-2xl space-y-3">
              <p className="font-serif text-base font-bold text-sheeba-dark">No event records found</p>
              <p className="text-xs text-gray-500 font-light max-w-sm mx-auto">
                When you register and check in to events using direct organizer links, your verified timeline and credentials will appear here.
              </p>
            </div>
          ) : (
            tickets.map((t) => <AttendanceRecordCard key={t.id} ticket={t} />)
          )}
        </div>
      </div>

      <DashboardExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        user={user}
        userProfession={userProfession}
        tickets={tickets}
        publicShareUrl={publicShareUrl}
        copied={copied}
        onCopyLink={handleCopyLink}
        onDownloadJpg={() => downloadAttendanceRecordJpg(user, userProfession, tickets)}
        onDownloadPdf={() => window.print()}
      />
    </div>
  );
};

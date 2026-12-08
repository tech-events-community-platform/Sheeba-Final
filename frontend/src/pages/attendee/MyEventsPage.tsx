import React from 'react';
import { Clock, QrCode } from 'lucide-react';
import { useMyEvents } from '../../components/attendee/my-events/useMyEvents';
import { UpcomingRegistrationsTab } from '../../components/attendee/my-events/UpcomingRegistrationsTab';
import { PastRegistrationsTab } from '../../components/attendee/my-events/PastRegistrationsTab';
import { MyTicketsTab } from '../../components/attendee/my-events/MyTicketsTab';
import { AttendeeTicketInfoModal } from '../../components/attendee/my-events/AttendeeTicketInfoModal';

export const MyEventsPage: React.FC = () => {
  const {
    tickets,
    loading,
    activeTab,
    setActiveTab,
    highlightedTicketId,
    selectedAttendeeTicket,
    setSelectedAttendeeTicket,
    upcomingEvents,
    pastEvents,
    handleViewTicketQr,
    handlePrint,
  } = useMyEvents();

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16 w-full">
      <div className="space-y-1">
        <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#2D1F23]">
          My Registrations
        </h1>
        <p className="text-xs text-[#756366] font-light">
          Track upcoming events you've registered for and access your digital QR entry passes.
        </p>
      </div>

      <div className="flex border-b border-[#E8DDD7] gap-8 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('Upcoming')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'Upcoming'
              ? 'border-[#63474D] text-[#63474D]'
              : 'border-transparent text-[#756366] hover:text-[#2D1F23]'
          }`}
        >
          <img src="/calendar.webp" alt="Calendar" className="w-4 h-4 object-contain" />
          <span>Upcoming ({upcomingEvents.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('Past')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'Past'
              ? 'border-[#63474D] text-[#63474D]'
              : 'border-transparent text-[#756366] hover:text-[#2D1F23]'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Past Events ({pastEvents.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('Tickets')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'Tickets'
              ? 'border-[#63474D] text-[#63474D]'
              : 'border-transparent text-[#756366] hover:text-[#2D1F23]'
          }`}
        >
          <QrCode className="w-4 h-4" />
          <span>My Tickets ({tickets.length})</span>
        </button>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-[#FAF7F5] border border-[#E8DDD7] rounded-2xl" />
          ))}
        </div>
      ) : activeTab === 'Upcoming' ? (
        <UpcomingRegistrationsTab
          upcomingEvents={upcomingEvents}
          pastEventsCount={pastEvents.length}
          onDiscover={() => setActiveTab('Discover')}
          onViewPast={() => setActiveTab('Past')}
          onViewTicketQr={handleViewTicketQr}
        />
      ) : activeTab === 'Past' ? (
        <PastRegistrationsTab pastEvents={pastEvents} />
      ) : (
        <MyTicketsTab
          tickets={tickets}
          highlightedTicketId={highlightedTicketId}
          onSelectTicket={setSelectedAttendeeTicket}
          onPrint={handlePrint}
        />
      )}

      <AttendeeTicketInfoModal
        ticket={selectedAttendeeTicket}
        onClose={() => setSelectedAttendeeTicket(null)}
      />
    </div>
  );
};

import { useEffect, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { api } from '../../../services/api';
import type { Ticket } from '../../../types/ticket';
import type { Event } from '../../../types/event';
import { printTicketPass } from '../../../utils/printTicket';
import { isEventPassed } from '../../../utils/date';

export interface RegisteredEventEntry {
  ticket: Ticket;
  event: Partial<Event>;
  isPassed: boolean;
  isAttended: boolean;
  isPending: boolean;
  isRejected: boolean;
}

export function useMyEvents() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [allEvents, setAllEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'Upcoming' | 'Past' | 'Tickets' | 'Discover'>(
    'Upcoming'
  );
  const [highlightedTicketId, setHighlightedTicketId] = useState<string | null>(null);
  const [selectedAttendeeTicket, setSelectedAttendeeTicket] = useState<Ticket | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (user) {
          const userTickets = await api.registration.getAttendeeTickets(user.id);
          setTickets(userTickets);
        }
        const events = await api.events.getAll();
        setAllEvents(events);
      } catch (e) {
        console.error('Failed to load attendee registrations:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const registeredEvents: RegisteredEventEntry[] = tickets.map((ticket) => {
    const matchedEvent = allEvents.find((e) => e.id === ticket.eventId);
    const eventObj =
      matchedEvent ||
      ({
        id: ticket.eventId,
        title: ticket.eventTitle,
        type: ticket.eventType,
        date: ticket.eventDate,
        time: ticket.eventTime,
        location: ticket.eventLocation,
        organizerName: 'Community Organizer',
        status: 'open',
        isPaid: ticket.isPaid,
        ticketPrice: ticket.ticketPrice,
      } as Partial<Event>);

    const isPassed = Boolean(
      eventObj.isPassed ||
        ticket.isExpired ||
        isEventPassed(
          (ticket as any).rawEventDate || eventObj.date || ticket.eventDate || ticket.expiresAt
        )
    );
    const isAttended = ticket.status === 'Checked in' || ticket.status === 'Used';
    const isPending = Boolean(
      ticket.isPending || ticket.approvalStatus === 'pending' || ticket.status === 'Pending Approval'
    );
    const isRejected = Boolean(ticket.approvalStatus === 'rejected' || ticket.status === 'Rejected');

    return { ticket, event: eventObj, isPassed, isAttended, isPending, isRejected };
  });

  const upcomingEvents = registeredEvents.filter((item) => !item.isPassed);
  const pastEvents = registeredEvents.filter((item) => item.isPassed);

  const handleViewTicketQr = (ticketId: string) => {
    setActiveTab('Tickets');
    setHighlightedTicketId(ticketId);
    setTimeout(() => {
      const el = document.getElementById(`ticket-card-${ticketId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  const handlePrint = (ticketId?: string) => {
    if (!ticketId) {
      window.print();
      return;
    }
    printTicketPass(`ticket-card-${ticketId}`);
  };

  return {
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
  };
}

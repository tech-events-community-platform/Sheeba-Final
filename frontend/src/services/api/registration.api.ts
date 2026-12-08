import type { Ticket } from '../../types/ticket';
import type { User } from '../../types/user';
import { requestApi } from './client';
import { attendeeRosterStore, eventsStore, ticketsStore } from './stores';

export const registrationApi = {
  registerForEvent: async (params: {
    eventId: string;
    attendee: User;
    answers?: Record<string, any>;
    paymentReference?: string;
    paymentMethod?: string;
    screenshotUrl?: string;
    screenshotBase64?: string;
  }): Promise<{
    ticket?: Ticket;
    isPaymentRequired: boolean;
    checkoutUrl?: string;
    isPendingApproval?: boolean;
    approvalStatus?: 'pending' | 'approved' | 'rejected';
    message?: string;
  }> => {
    try {
      const res = await requestApi(`/events/${params.eventId}/register`, {
        method: 'POST',
        body: JSON.stringify({
          attendee: params.attendee,
          answers: params.answers,
          paymentReference: params.paymentReference,
          paymentMethod: params.paymentMethod,
          screenshotUrl: params.screenshotUrl,
          screenshotBase64: params.screenshotBase64,
        }),
      });
      if (res.data) {
        if (res.data.ticket) ticketsStore.unshift(res.data.ticket);
        return res.data;
      }
    } catch (err: any) {
      const errMsg = err?.response?.data?.message || err?.data?.message || err?.message || 'Event registration failed.';
      throw new Error(errMsg);
    }

    const event = eventsStore.find((e) => e.id === params.eventId);
    if (!event) throw new Error('Event not found.');
    if (event.registeredCount >= event.capacity) throw new Error('Event capacity has been reached.');

    if (event.requiresApproval) {
      event.registeredCount += 1;
      const regId = `reg_${Date.now()}`;
      if (!attendeeRosterStore[event.id]) attendeeRosterStore[event.id] = [];
      attendeeRosterStore[event.id].push({
        id: `roster_${Date.now()}`,
        registrationId: regId,
        attendeeId: params.attendee.id,
        name: params.attendee.name,
        email: params.attendee.email,
        registrationDate: new Date().toISOString().split('T')[0],
        status: 'Registered',
        approvalStatus: 'pending',
        badges: [],
        answers: params.answers,
      });
      return {
        ticket: undefined,
        isPaymentRequired: false,
        isPendingApproval: true,
        approvalStatus: 'pending',
        message: 'Registration submitted! This event requires organizer approval before your ticket pass is issued.',
      };
    }

    if (event.isPaid && !params.paymentReference) {
      return {
        ticket: null as any,
        isPaymentRequired: true,
        checkoutUrl: `https://checkout.chapa.co/checkout/payment-simulation?amount=${event.ticketPrice}&currency=ETB`,
      };
    }

    event.registeredCount += 1;
    if (event.registeredCount >= event.capacity) event.status = 'closed';

    const ticketId = `SHB-${Math.floor(1000 + Math.random() * 9000)}-2026`;
    const signedQrToken = `shb_signed_${params.eventId}_${params.attendee.id}_${Date.now()}`;
    const nextDay = new Date(new Date(event.date));
    nextDay.setDate(nextDay.getDate() + 1);

    const newTicket: Ticket = {
      id: ticketId,
      registrationId: `reg_${Date.now()}`,
      eventId: event.id,
      eventTitle: event.title,
      eventType: event.type,
      eventDate: event.date,
      eventTime: event.time,
      eventLocation: event.location,
      attendeeId: params.attendee.id,
      attendeeName: params.attendee.name,
      attendeeEmail: params.attendee.email,
      qrToken: signedQrToken,
      status: 'Valid',
      issuedAt: new Date().toISOString(),
      expiresAt: nextDay.toISOString(),
      isPaid: event.isPaid,
      ticketPrice: event.ticketPrice,
      currency: 'ETB',
    };

    ticketsStore.unshift(newTicket);
    if (!attendeeRosterStore[event.id]) attendeeRosterStore[event.id] = [];
    attendeeRosterStore[event.id].push({
      id: `roster_${Date.now()}`,
      registrationId: newTicket.registrationId,
      attendeeId: params.attendee.id,
      name: params.attendee.name,
      email: params.attendee.email,
      registrationDate: new Date().toISOString().split('T')[0],
      status: 'Registered',
      badges: [],
    });

    return { ticket: newTicket, isPaymentRequired: false };
  },

  getMyTickets: async (attendeeId?: string): Promise<Ticket[]> => {
    try {
      const res = await requestApi('/tickets');
      if (res.data && Array.isArray(res.data)) return res.data;
    } catch {
      try {
        const userRes = await requestApi('/users/me/tickets');
        if (userRes.data && Array.isArray(userRes.data)) return userRes.data;
      } catch {
        // fallback
      }
    }
    return attendeeId ? ticketsStore.filter((t) => t.attendeeId === attendeeId) : ticketsStore;
  },

  getAttendeeTickets: async (attendeeId: string): Promise<Ticket[]> => {
    return registrationApi.getMyTickets(attendeeId);
  },

  getTicketByEvent: async (eventId: string, attendeeId: string): Promise<Ticket | null> => {
    try {
      const res = await requestApi(`/tickets/${eventId}`);
      if (res.data) return res.data;
    } catch {
      // fallback
    }
    return ticketsStore.find((t) => t.eventId === eventId && t.attendeeId === attendeeId) || null;
  },

  cancelRegistration: async (ticketId: string): Promise<boolean> => {
    const ticket = ticketsStore.find((t) => t.id === ticketId);
    if (ticket) {
      ticket.status = 'Cancelled';
      const ev = eventsStore.find((e) => e.id === ticket.eventId);
      if (ev && ev.registeredCount > 0) {
        ev.registeredCount -= 1;
        if (ev.status === 'closed') ev.status = 'open';
      }
      return true;
    }
    return false;
  },
};

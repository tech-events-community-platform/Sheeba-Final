import { query, getClient } from '../../config/db';
import { UserRole } from '../../types';
import { EmailService } from '../email.service';
import { getFrontendUrl } from '../../config/env';
import { getEventById } from './eventQueries.service';
import { invalidateEventCaches, issueTicketAndQr } from './eventFormatter';

async function verifyEventAndRegistration(eventId: string, registrationId: string, userId: string, userRole: UserRole) {
  const existing = await query('SELECT id, organizer_id FROM events WHERE id::text = $1 OR share_link_token = $1', [
    eventId,
  ]);
  if (!existing.rowCount || existing.rowCount === 0) {
    const err: any = new Error('Event not found.');
    err.statusCode = 404;
    throw err;
  }

  const realEventId = (existing.rows[0] as any).id;
  if (existing.rows[0].organizer_id !== userId && userRole !== 'admin') {
    const err: any = new Error('Unauthorized. Only the event organizer can review applications.');
    err.statusCode = 403;
    throw err;
  }

  const event = await getEventById(realEventId);
  const regRes = await query(
    `SELECT r.*, u.full_name, u.email, u.phone, u.organization
     FROM registrations r
     JOIN users u ON r.user_id = u.id
     WHERE r.id = $1 AND r.event_id = $2`,
    [registrationId, realEventId]
  );

  if (!regRes.rowCount || regRes.rowCount === 0) {
    const err: any = new Error('Registration record not found.');
    err.statusCode = 404;
    throw err;
  }

  return { event, reg: regRes.rows[0] };
}

export async function approveAttendeeRegistration(
  eventId: string,
  registrationId: string,
  userId: string,
  userRole: UserRole
): Promise<any> {
  const { event, reg } = await verifyEventAndRegistration(eventId, registrationId, userId, userRole);
  const attendeeUser = {
    id: reg.user_id,
    full_name: reg.full_name,
    email: reg.email,
    phone: reg.phone,
    organization: reg.organization,
  };

  const client = await getClient();
  try {
    await client.query('BEGIN');
    await client.query(`UPDATE registrations SET approval_status = 'approved', updated_at = NOW() WHERE id = $1`, [
      registrationId,
    ]);

    let formattedTicket: any = null;
    if (!event.isPaid || event.ticketPrice <= 0 || reg.payment_status === 'settled') {
      const existingTicket = await client.query('SELECT * FROM tickets WHERE registration_id = $1', [registrationId]);

      if (existingTicket.rowCount && existingTicket.rowCount > 0) {
        const rawTicket = existingTicket.rows[0];
        await client.query("UPDATE tickets SET status = 'ISSUED', updated_at = NOW() WHERE id = $1", [rawTicket.id]);
        formattedTicket = {
          id: rawTicket.ticket_code || rawTicket.id,
          registrationId,
          eventId: event.id,
          eventTitle: event.title,
          eventType: event.type,
          eventDate: event.date,
          eventTime: event.time,
          eventLocation: event.location,
          attendeeId: attendeeUser.id,
          attendeeName: attendeeUser.full_name,
          attendeeEmail: attendeeUser.email,
          qrToken: rawTicket.qr_token,
          qrDataUrl: rawTicket.qr_code_data_url,
          status: 'Valid',
          issuedAt: rawTicket.created_at,
          expiresAt: rawTicket.expires_at,
          isPaid: rawTicket.is_paid,
          ticketPrice: rawTicket.ticket_price,
          currency: 'ETB',
        };
      } else {
        const issued = await issueTicketAndQr(client, {
          event,
          registrationId,
          attendeeId: attendeeUser.id,
          attendeeName: attendeeUser.full_name,
          attendeeEmail: attendeeUser.email,
        });
        formattedTicket = issued.formattedTicket;
      }
    }

    await client.query('COMMIT');
    await invalidateEventCaches(event.id);

    try {
      if (attendeeUser.email) {
        const frontendUrl = getFrontendUrl();
        const ticketUrl = `${frontendUrl}/e/${event.shareLinkToken || event.id}/checkout`;
        const isPendingPayment = Boolean(event.isPaid && event.ticketPrice > 0 && reg.payment_status !== 'settled');

        await EmailService.sendApplicationApprovedEmail(
          attendeeUser.email,
          attendeeUser.full_name || 'Attendee',
          event.title,
          event.date,
          event.time,
          event.location,
          isPendingPayment,
          event.ticketPrice,
          ticketUrl
        );
      }
    } catch (emailErr) {
      console.warn('Failed to send application approval email:', emailErr);
    }

    return {
      success: true,
      approvalStatus: 'approved',
      ticket: formattedTicket,
      isPaymentRequired: Boolean(event.isPaid && event.ticketPrice > 0 && reg.payment_status !== 'settled'),
      message: 'Attendee application approved successfully.',
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function rejectAttendeeRegistration(
  eventId: string,
  registrationId: string,
  userId: string,
  userRole: UserRole,
  reason?: string
): Promise<any> {
  const { event, reg } = await verifyEventAndRegistration(eventId, registrationId, userId, userRole);

  const client = await getClient();
  try {
    await client.query('BEGIN');
    await client.query(`UPDATE registrations SET approval_status = 'rejected', updated_at = NOW() WHERE id = $1`, [
      registrationId,
    ]);
    await client.query("UPDATE tickets SET status = 'CANCELLED', updated_at = NOW() WHERE registration_id = $1", [
      registrationId,
    ]);
    await client.query('COMMIT');

    await invalidateEventCaches(event.id);

    try {
      if (reg.email) {
        await EmailService.sendApplicationRejectedEmail(
          reg.email,
          reg.full_name || 'Attendee',
          event.title,
          reason
        );
      }
    } catch (emailErr) {
      console.warn('Failed to send rejection email:', emailErr);
    }

    return {
      success: true,
      approvalStatus: 'rejected',
      message: 'Attendee application rejected.',
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function bulkApproveRegistrations(
  eventId: string,
  userId: string,
  userRole: UserRole,
  registrationIds: string[]
): Promise<{ approvedCount: number; failedCount: number; results: any[] }> {
  let approvedCount = 0;
  let failedCount = 0;
  const results: any[] = [];

  for (const regId of registrationIds) {
    try {
      const res = await approveAttendeeRegistration(eventId, regId, userId, userRole);
      results.push({ registrationId: regId, success: true, ...res });
      approvedCount++;
    } catch (err: any) {
      console.warn(`Bulk approve error for registration ${regId}:`, err.message);
      results.push({ registrationId: regId, success: false, error: err.message });
      failedCount++;
    }
  }

  return { approvedCount, failedCount, results };
}

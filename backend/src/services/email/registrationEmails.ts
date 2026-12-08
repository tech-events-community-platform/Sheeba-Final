import { getFrontendUrl } from '../../config/env';
import { buildQrAttachment, dispatchEmail } from './emailClient';

export async function sendRegistrationConfirmationEmail(
  toEmail: string,
  fullName: string,
  eventTitle: string,
  date: string,
  time: string,
  location: string
): Promise<void> {
  const subject = `You're registered for ${eventTitle}`;
  const htmlBody = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #2D1F23; background-color: #FAF7F5; border-radius: 16px;">
      <h1 style="color: #63474D; font-size: 24px; margin-bottom: 8px;">Registration Confirmed</h1>
      <h2 style="font-size: 20px; font-weight: bold; margin-top: 0; color: #2D1F23;">You're registered for ${eventTitle}</h2>
      <p>Hello ${fullName},</p>
      <p>Your registration is confirmed! Here are the event details:</p>
      <div style="background-color: #FFFFFF; border: 1px solid #E8DDD7; border-radius: 12px; padding: 16px; margin: 20px 0;">
        <p style="margin: 6px 0;"><strong>Event:</strong> ${eventTitle}</p>
        <p style="margin: 6px 0;"><strong>Date:</strong> ${date}</p>
        <p style="margin: 6px 0;"><strong>Time:</strong> ${time}</p>
        <p style="margin: 6px 0;"><strong>Location:</strong> ${location}</p>
      </div>
      <p style="font-size: 14px; color: #63474D; font-weight: bold;">
        Important: Verified badges unlock when the organizer checks you in at the door!
      </p>
      <div style="margin: 24px 0;">
        <a href="${getFrontendUrl()}/app/badges" style="background-color: #63474D; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
          View Your Badges & Passes
        </a>
      </div>
      <p style="font-size: 12px; color: #756366; margin-top: 32px;">Sheeba Platform • Ethiopian Tech Community Credentials</p>
    </div>
  `;

  await dispatchEmail(toEmail, subject, htmlBody, fullName);
}

export async function sendManualRegistrationTicketEmail(params: {
  toEmail: string;
  fullName: string;
  eventTitle: string;
  date: string;
  time: string;
  location: string;
  ticketCode: string;
  qrDataUrl?: string;
  isExistingUser: boolean;
}): Promise<void> {
  const { toEmail, fullName, eventTitle, date, time, location, ticketCode, qrDataUrl, isExistingUser } = params;
  const frontendUrl = getFrontendUrl();
  const actionUrl = isExistingUser
    ? `${frontendUrl}/login?email=${encodeURIComponent(toEmail)}`
    : `${frontendUrl}/register?email=${encodeURIComponent(toEmail)}`;

  const { qrCid, attachments } = buildQrAttachment(ticketCode, qrDataUrl);
  const subject = `Event Registration & Ticket: ${eventTitle}`;
  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px 24px; color: #2D1F23; background-color: #FAF7F5; border-radius: 20px; border: 1px solid #E8DDD7;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #63474D; font-size: 26px; margin: 0; font-weight: 800; letter-spacing: -0.5px;">Sheeba</h1>
        <p style="font-size: 13px; color: #756366; margin: 4px 0 0 0;">Event Organization & Verifiable Credentials</p>
      </div>
      <div style="background-color: #FFFFFF; border: 1px solid #E8DDD7; border-radius: 16px; padding: 28px; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
        <h2 style="color: #2D1F23; font-size: 20px; margin-top: 0; margin-bottom: 12px;">You've been registered for ${eventTitle}!</h2>
        <p style="color: #555; line-height: 1.6; margin: 0 0 16px 0; font-size: 14px;">Hello ${fullName},</p>
        <p style="color: #555; line-height: 1.6; margin: 0 0 20px 0; font-size: 14px;">
          The event organizer has registered you for <strong>${eventTitle}</strong>. Your official entry pass and QR ticket have been generated.
        </p>
        <div style="background-color: #FAF7F5; border: 1px solid #E8DDD7; border-radius: 12px; padding: 20px; margin: 20px 0;">
          <p style="margin: 6px 0; font-size: 14px;"><strong>Event:</strong> ${eventTitle}</p>
          <p style="margin: 6px 0; font-size: 14px;"><strong>Date:</strong> ${date}</p>
          <p style="margin: 6px 0; font-size: 14px;"><strong>Time:</strong> ${time}</p>
          <p style="margin: 6px 0; font-size: 14px;"><strong>Location:</strong> ${location}</p>
          <p style="margin: 6px 0; font-size: 14px;"><strong>Ticket Code:</strong> <span style="font-family: monospace; font-weight: bold; color: #63474D;">${ticketCode}</span></p>
        </div>
        ${qrDataUrl
      ? `<div style="text-align: center; margin: 24px 0; padding: 16px; background-color: #FAF7F5; border-radius: 16px; border: 1px solid #E8DDD7;">
          <p style="font-size: 12px; font-weight: bold; color: #63474D; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 12px;">Your QR Entry Pass</p>
          <img src="cid:${qrCid}" alt="QR Ticket Code" width="180" height="180" style="width: 180px; height: 180px; max-width: 100%; display: inline-block; border-radius: 8px; aspect-ratio: 1/1;" />
          <p style="font-size: 11px; color: #756366; margin-top: 8px;">Present this QR code at the event door for scan verification & check-in.</p>
        </div>`
      : ''}
        <div style="background-color: #FFF8F6; border-left: 4px solid #63474D; padding: 14px 16px; border-radius: 6px; margin: 24px 0;">
          <p style="margin: 0; font-size: 13px; color: #63474D; line-height: 1.5;">
            ${isExistingUser
      ? `<strong>Account Ready:</strong> Sign in with your registered email <strong>${toEmail}</strong> to view your ticket and pass anytime on your dashboard.`
      : `<strong>Account Setup Required:</strong> Use your registered email <strong>${toEmail}</strong> to create/finish setting up your Sheeba account and access your dashboard pass.`}
          </p>
        </div>
        <div style="margin: 24px 0; text-align: center;">
          <a href="${actionUrl}" style="background-color: #63474D; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 14px; display: inline-block;">
            ${isExistingUser ? 'Sign In & View Ticket' : 'Complete Account Setup'}
          </a>
        </div>
      </div>
      <p style="font-size: 11px; color: #99878B; text-align: center; margin-top: 28px; line-height: 1.4;">
        Sheeba Platform • Ethiopian Tech Community Credentials<br />
        Addis Ababa, Ethiopia
      </p>
    </div>
  `;

  await dispatchEmail(toEmail, subject, htmlBody, fullName, undefined, attachments);
}

export async function sendManualRegistrationExistingUserEmail(params: {
  toEmail: string;
  fullName: string;
  eventTitle: string;
  ticketCode?: string;
  qrDataUrl?: string;
  isPaymentPending?: boolean;
  eventId?: string;
}): Promise<void> {
  const { toEmail, fullName, eventTitle, ticketCode, qrDataUrl, isPaymentPending } = params;
  const loginUrl = `${getFrontendUrl()}/login`;
  const { qrCid, attachments } = !isPaymentPending && qrDataUrl
    ? buildQrAttachment(ticketCode, qrDataUrl)
    : { qrCid: '', attachments: [] };

  const subject = isPaymentPending
    ? `Registration Confirmation: ${eventTitle} (Payment Pending)`
    : `Registration Confirmation: ${eventTitle}`;

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px 24px; color: #2D1F23; background-color: #FAF7F5; border-radius: 20px; border: 1px solid #E8DDD7;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #63474D; font-size: 26px; margin: 0; font-weight: 800; letter-spacing: -0.5px;">Sheeba</h1>
        <p style="font-size: 13px; color: #756366; margin: 4px 0 0 0;">Event Organization & Verifiable Credentials</p>
      </div>
      <div style="background-color: #FFFFFF; border: 1px solid #E8DDD7; border-radius: 16px; padding: 28px; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
        <p style="color: #2D1F23; font-size: 16px; font-weight: 600; margin: 0 0 16px 0;">Hello ${fullName || 'Attendee'},</p>
        <p style="color: #555; line-height: 1.6; margin: 0 0 16px 0; font-size: 14px;">
          You have been successfully registered for <strong>${eventTitle}</strong> by the event organizer.
        </p>
        <p style="color: #555; line-height: 1.6; margin: 0 0 20px 0; font-size: 14px;">
          Please log in using your existing Sheeba credentials to access your account, review event details, and view your registration pass.
        </p>
        <div style="margin: 24px 0; text-align: center;">
          <a href="${loginUrl}" style="background-color: #63474D; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 14px; display: inline-block; -webkit-text-size-adjust: none;">
            Login to Sheeba
          </a>
        </div>
        ${isPaymentPending
      ? `<div style="background-color: #FFFBEB; border-left: 4px solid #D97706; padding: 14px 16px; border-radius: 6px; margin: 20px 0;">
                 <p style="margin: 0; font-size: 13px; color: #92400E; line-height: 1.5;">
                   <strong>Payment Status: Pending.</strong> Your registration has been recorded. Once your payment is verified or settled through an authorized channel, your active dynamic entrance QR pass will be unlocked in your Sheeba dashboard.
                 </p>
               </div>`
      : !isPaymentPending && qrDataUrl
        ? `<div style="text-align: center; margin: 24px 0; padding: 20px; background-color: #FAF7F5; border-radius: 16px; border: 1px solid #E8DDD7;">
          <p style="font-size: 12px; font-weight: bold; color: #63474D; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 12px;">Your Entrance Pass</p>
          <img src="cid:${qrCid}" alt="QR Ticket Code" width="180" height="180" style="width: 180px; height: 180px; max-width: 100%; display: inline-block; border-radius: 8px; aspect-ratio: 1/1;" />
          ${ticketCode ? `<p style="font-size: 13px; font-family: monospace; font-weight: bold; color: #63474D; margin: 8px 0 0 0;">Pass Code: ${ticketCode}</p>` : ''}
          <p style="font-size: 11px; color: #756366; margin-top: 8px;">Present this QR code on event day for instant check-in verification.</p>
        </div>`
        : ''}
        <p style="color: #555; line-height: 1.6; margin: 20px 0 0 0; font-size: 14px;">We look forward to seeing you there!</p>
        <p style="color: #2D1F23; font-weight: 600; margin: 20px 0 0 0; font-size: 14px;">Best regards,<br />The Sheeba Team</p>
      </div>
      <p style="font-size: 11px; color: #99878B; text-align: center; margin-top: 28px; line-height: 1.4;">
        Sheeba Platform • Ethiopian Tech Community Credentials<br />
        Addis Ababa, Ethiopia
      </p>
    </div>
  `;

  await dispatchEmail(toEmail, subject, htmlBody, fullName, undefined, attachments);
}

import { getFrontendUrl } from '../../config/env';
import { buildQrAttachment, dispatchEmail } from './emailClient';

export async function sendManualRegistrationNewUserEmail(params: {
  toEmail: string;
  fullName: string;
  eventTitle: string;
  initialPassword?: string;
  passwordSetupLink?: string;
  ticketCode?: string;
  qrDataUrl?: string;
  isPaymentPending?: boolean;
  eventId?: string;
}): Promise<void> {
  const {
    toEmail,
    fullName,
    eventTitle,
    initialPassword,
    passwordSetupLink,
    ticketCode,
    qrDataUrl,
    isPaymentPending,
  } = params;
  const loginUrl = `${getFrontendUrl()}/login`;
  const { qrCid, attachments } = !isPaymentPending && qrDataUrl
    ? buildQrAttachment(ticketCode, qrDataUrl)
    : { qrCid: '', attachments: [] };

  const subject = 'Your Sheeba Account and Event Registration';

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
        <p style="color: #555; line-height: 1.6; margin: 0 0 16px 0; font-size: 14px;">
          Your Sheeba account has been created. You can log in using the credentials below:
        </p>
        <div style="background-color: #FAF7F5; border: 1px solid #E8DDD7; border-radius: 12px; padding: 18px; margin: 20px 0;">
          <p style="margin: 0 0 10px 0; font-size: 14px; color: #2D1F23;">
            <strong>Email:</strong> <span style="font-family: monospace; color: #63474D;">${toEmail}</span>
          </p>
          ${initialPassword
      ? `<p style="margin: 0; font-size: 14px; color: #2D1F23;">
          <strong>Initial password:</strong> <code style="font-family: 'SF Mono', Consolas, Monaco, monospace; font-size: 15px; font-weight: bold; background-color: #FFFFFF; padding: 4px 10px; border-radius: 6px; border: 1px solid #E8DDD7; color: #63474D; display: inline-block;">${initialPassword}</code>
        </p>`
      : passwordSetupLink
        ? `<p style="margin: 0; font-size: 13px; color: #63474D;">
            <a href="${passwordSetupLink}" style="color: #63474D; font-weight: bold;">Set your password here</a>
          </p>`
        : ''}
        </div>
        <div style="margin: 24px 0; text-align: center;">
          <a href="${loginUrl}" style="background-color: #63474D; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 14px; display: inline-block; -webkit-text-size-adjust: none;">
            Login to Sheeba
          </a>
        </div>
        <div style="background-color: #FFF8F6; border-left: 4px solid #FFA686; padding: 14px 16px; border-radius: 6px; margin: 20px 0;">
          <p style="margin: 0 0 6px 0; font-size: 13px; color: #63474D; line-height: 1.5; font-weight: bold;">Security Requirement:</p>
          <p style="margin: 0; font-size: 12px; color: #63474D; line-height: 1.5;">
            For your security, please change your password immediately after your first login. Do not share your password with anyone.
          </p>
        </div>
        <p style="color: #555; line-height: 1.6; margin: 16px 0; font-size: 14px;">
          Once logged in, you can view your account and event registration. Your QR ticket will be available according to the event's registration, approval, and payment rules.
        </p>
        ${isPaymentPending
      ? `<div style="background-color: #FFFBEB; border-left: 4px solid #D97706; padding: 14px 16px; border-radius: 6px; margin: 20px 0;">
                 <p style="margin: 0; font-size: 13px; color: #92400E; line-height: 1.5;">
                   <strong>Registration Status: Pending Payment / Review.</strong> Your registration has been recorded. Once your payment is verified or settled by the organizer, your active entrance QR ticket will be unlocked in your Sheeba dashboard.
                 </p>
               </div>`
      : !isPaymentPending && qrDataUrl
        ? `<div style="text-align: center; margin: 24px 0; padding: 20px; background-color: #FAF7F5; border-radius: 16px; border: 1px solid #E8DDD7;">
          <p style="font-size: 12px; font-weight: bold; color: #63474D; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 12px;">Your QR Entrance Pass</p>
          <img src="cid:${qrCid}" alt="QR Ticket Code" width="180" height="180" style="width: 180px; height: 180px; max-width: 100%; display: inline-block; border-radius: 8px; aspect-ratio: 1/1;" />
          ${ticketCode ? `<p style="font-size: 13px; font-family: monospace; font-weight: bold; color: #63474D; margin: 8px 0 0 0;">Pass Code: ${ticketCode}</p>` : ''}
          <p style="font-size: 11px; color: #756366; margin-top: 8px;">Present this QR code on event day for instant check-in verification.</p>
        </div>`
        : ''}
        <p style="color: #2D1F23; font-weight: bold; margin: 24px 0 0 0; font-size: 15px;">Welcome to Sheeba!</p>
      </div>
      <p style="font-size: 11px; color: #99878B; text-align: center; margin-top: 28px; line-height: 1.4;">
        Sheeba Platform • Ethiopian Tech Community Credentials<br />
        Addis Ababa, Ethiopia
      </p>
    </div>
  `;

  await dispatchEmail(toEmail, subject, htmlBody, fullName, undefined, attachments);
}

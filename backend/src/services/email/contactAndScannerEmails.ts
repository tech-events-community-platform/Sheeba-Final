import { getFrontendUrl } from '../../config/env';
import { dispatchEmail } from './emailClient';

export async function sendContactUsNotification(data: {
  name: string;
  email: string;
  subject: string;
  category?: string;
  message: string;
}): Promise<void> {
  const teamEmail = process.env.CONTACT_RECIPIENT_EMAIL || process.env.BREVO_SENDER_EMAIL || 'sheebanet.events@gmail.com';
  const emailSubject = `📬 [Contact Us] ${data.category ? `[${data.category}] ` : ''}${data.subject} - from ${data.name}`;
  const formattedDate = new Date().toLocaleString('en-US', {
    timeZone: 'Africa/Addis_Ababa',
    dateStyle: 'full',
    timeStyle: 'short',
  });

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 620px; margin: 0 auto; padding: 32px 24px; color: #2D1F23; background-color: #FAF7F5; border-radius: 20px; border: 1px solid #E8DDD7;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #63474D; font-size: 26px; margin: 0; font-weight: 800; letter-spacing: -0.5px;">Sheeba</h1>
        <p style="font-size: 13px; color: #756366; margin: 4px 0 0 0;">New Contact Form Submission</p>
      </div>
      <div style="background-color: #FFFFFF; border: 1px solid #E8DDD7; border-radius: 16px; padding: 28px; box-shadow: 0 4px 12px rgba(99, 71, 77, 0.04);">
        <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #F0E8E4; padding-bottom: 16px; margin-bottom: 20px;">
          <span style="display: inline-block; background-color: #F3EAE6; color: #63474D; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; padding: 4px 12px; border-radius: 9999px;">
            ${data.category || 'General Inquiry'}
          </span>
          <span style="font-size: 12px; color: #99878B;">${formattedDate} EAT</span>
        </div>
        <h2 style="color: #2D1F23; font-size: 20px; margin-top: 0; margin-bottom: 16px; line-height: 1.3;">${data.subject}</h2>
        <div style="background-color: #FAF7F5; border-left: 4px solid #63474D; border-radius: 8px; padding: 14px 18px; margin-bottom: 22px;">
          <p style="margin: 0 0 6px 0; font-size: 13px; color: #756366;">
            <strong style="color: #2D1F23;">From:</strong> ${data.name} &lt;<a href="mailto:${data.email}" style="color: #63474D; text-decoration: underline;">${data.email}</a>&gt;
          </p>
          <p style="margin: 0; font-size: 13px; color: #756366;">
            <strong style="color: #2D1F23;">Topic:</strong> ${data.category || 'General Inquiry'}
          </p>
        </div>
        <div style="margin-bottom: 24px;">
          <p style="font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #AA767C; margin-bottom: 8px;">Message Content:</p>
          <div style="white-space: pre-wrap; font-size: 14px; line-height: 1.6; color: #333; background-color: #FAF7F5; border: 1px solid #E8DDD7; border-radius: 12px; padding: 18px;">${data.message.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
        </div>
        <div style="text-align: center; margin-top: 24px;">
          <a href="mailto:${data.email}?subject=Re: ${encodeURIComponent(data.subject)}" style="background-color: #63474D; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 13px; display: inline-block;">
            Reply Directly to ${data.name}
          </a>
        </div>
      </div>
      <p style="font-size: 11px; color: #99878B; text-align: center; margin-top: 24px; line-height: 1.4;">
        This message was sent from the Sheeba Contact Us portal.<br />
        Addis Ababa, Ethiopia
      </p>
    </div>
  `;

  await dispatchEmail(teamEmail, emailSubject, htmlBody, 'Sheeba Team', { email: data.email, name: data.name });
}

export async function sendContactAcknowledgmentEmail(
  toEmail: string,
  fullName: string,
  subject: string
): Promise<void> {
  const emailSubject = `We received your message: "${subject}"`;
  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px 24px; color: #2D1F23; background-color: #FAF7F5; border-radius: 20px; border: 1px solid #E8DDD7;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #63474D; font-size: 26px; margin: 0; font-weight: 800; letter-spacing: -0.5px;">Sheeba</h1>
        <p style="font-size: 13px; color: #756366; margin: 4px 0 0 0;">Event Organization & Verifiable Credentials</p>
      </div>
      <div style="background-color: #FFFFFF; border: 1px solid #E8DDD7; border-radius: 16px; padding: 28px; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
        <h2 style="color: #2D1F23; font-size: 20px; margin-top: 0; margin-bottom: 12px;">Thank you for contacting Sheeba!</h2>
        <p style="color: #555; line-height: 1.6; margin: 0 0 16px 0; font-size: 14px;">Hello ${fullName},</p>
        <p style="color: #555; line-height: 1.6; margin: 0 0 16px 0; font-size: 14px;">
          We have received your message regarding <strong>"${subject}"</strong>. Our team reviews every inquiry and will get back to you promptly, typically within 24 hours.
        </p>
        <p style="color: #555; line-height: 1.6; margin: 0 0 20px 0; font-size: 14px;">
          In the meantime, feel free to explore upcoming community tech events, hackathons, and verifiable credentials on the Sheeba platform.
        </p>
        <div style="margin: 24px 0; text-align: center;">
          <a href="${getFrontendUrl()}" style="background-color: #63474D; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 13px; display: inline-block;">
            Visit Sheeba Platform
          </a>
        </div>
        <div style="background-color: #FFF8F6; border-left: 4px solid #FFA686; padding: 12px 16px; border-radius: 4px; margin-top: 24px;">
          <p style="margin: 0; font-size: 12px; color: #63474D; line-height: 1.5;">
            <strong>Note:</strong> If you did not submit this message or need urgent assistance, reach out directly to <a href="mailto:sheebanet.events@gmail.com" style="color: #63474D; font-weight: 600;">sheebanet.events@gmail.com</a>.
          </p>
        </div>
      </div>
      <p style="font-size: 11px; color: #99878B; text-align: center; margin-top: 24px; line-height: 1.4;">
        Sheeba Platform • Ethiopian Tech Community Credentials<br />
        Addis Ababa, Ethiopia
      </p>
    </div>
  `;

  await dispatchEmail(toEmail, emailSubject, htmlBody, fullName);
}

export async function sendScannerAssignmentExistingUserEmail(params: {
  toEmail: string;
  fullName: string;
  eventTitle: string;
  organizerName: string;
  eventDate: string;
  location: string;
}): Promise<void> {
  const { toEmail, fullName, eventTitle, organizerName, eventDate, location } = params;
  const scannerUrl = `${getFrontendUrl()}/scanner`;
  const subject = `You've been assigned as a Ticket Scanner for ${eventTitle}`;
  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px 24px; color: #2D1F23; background-color: #FAF7F5; border-radius: 20px; border: 1px solid #E8DDD7;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #63474D; font-size: 26px; margin: 0; font-weight: 800; letter-spacing: -0.5px;">Sheeba</h1>
        <p style="font-size: 13px; color: #756366; margin: 4px 0 0 0;">Event Gate & Ticket Verification</p>
      </div>
      <div style="background-color: #FFFFFF; border: 1px solid #E8DDD7; border-radius: 16px; padding: 28px; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
        <h2 style="color: #2D1F23; font-size: 20px; margin-top: 0; margin-bottom: 12px;">Scanner Assignment Invitation</h2>
        <p style="color: #555; line-height: 1.6; margin: 0 0 16px 0; font-size: 14px;">Hello ${fullName || 'there'},</p>
        <p style="color: #555; line-height: 1.6; margin: 0 0 16px 0; font-size: 14px;">
          <strong>${organizerName || 'The organizer'}</strong> has assigned you to manage gate check-ins and QR code scanning for:
        </p>
        <div style="background-color: #FAF7F5; border-left: 4px solid #63474D; padding: 14px 16px; margin: 16px 0; border-radius: 0 8px 8px 0;">
          <p style="margin: 0 0 6px 0; font-size: 15px; font-weight: bold; color: #2D1F23;">${eventTitle}</p>
          <p style="margin: 0 0 4px 0; font-size: 13px; color: #756366;">📅 Date: ${eventDate || 'See event details'}</p>
          <p style="margin: 0; font-size: 13px; color: #756366;">📍 Location: ${location || 'Venue'}</p>
        </div>
        <p style="color: #555; line-height: 1.6; margin: 0 0 16px 0; font-size: 14px;">
          You can log in to Sheeba using your <strong>existing account credentials</strong> to access the Scanner Portal.
        </p>
        <div style="margin: 24px 0; text-align: center;">
          <a href="${scannerUrl}" style="background-color: #63474D; color: #ffffff; padding: 12px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px; display: inline-block;">
            Open Scanner Portal
          </a>
        </div>
      </div>
      <p style="font-size: 11px; color: #99878B; text-align: center; margin-top: 24px; line-height: 1.4;">
        Sheeba Platform • Ethiopian Tech Community Credentials<br />
        Addis Ababa, Ethiopia
      </p>
    </div>
  `;

  await dispatchEmail(toEmail, subject, htmlBody, fullName);
}

export async function sendScannerAssignmentNewUserEmail(params: {
  toEmail: string;
  fullName: string;
  eventTitle: string;
  organizerName: string;
  eventDate: string;
  location: string;
  initialPassword: string;
}): Promise<void> {
  const { toEmail, fullName, eventTitle, organizerName, eventDate, location, initialPassword } = params;
  const loginUrl = `${getFrontendUrl()}/login`;
  const subject = `Your Sheeba Scanner Account for ${eventTitle}`;
  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px 24px; color: #2D1F23; background-color: #FAF7F5; border-radius: 20px; border: 1px solid #E8DDD7;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #63474D; font-size: 26px; margin: 0; font-weight: 800; letter-spacing: -0.5px;">Sheeba</h1>
        <p style="font-size: 13px; color: #756366; margin: 4px 0 0 0;">Event Gate & Ticket Verification</p>
      </div>
      <div style="background-color: #FFFFFF; border: 1px solid #E8DDD7; border-radius: 16px; padding: 28px; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
        <h2 style="color: #2D1F23; font-size: 20px; margin-top: 0; margin-bottom: 12px;">Your Scanner Staff Account</h2>
        <p style="color: #555; line-height: 1.6; margin: 0 0 16px 0; font-size: 14px;">Hello ${fullName || 'Scanner Staff'},</p>
        <p style="color: #555; line-height: 1.6; margin: 0 0 16px 0; font-size: 14px;">
          <strong>${organizerName || 'The organizer'}</strong> has assigned you to manage gate check-ins and QR code scanning for:
        </p>
        <div style="background-color: #FAF7F5; border-left: 4px solid #63474D; padding: 14px 16px; margin: 16px 0; border-radius: 0 8px 8px 0;">
          <p style="margin: 0 0 6px 0; font-size: 15px; font-weight: bold; color: #2D1F23;">${eventTitle}</p>
          <p style="margin: 0 0 4px 0; font-size: 13px; color: #756366;">📅 Date: ${eventDate || 'See event details'}</p>
          <p style="margin: 0; font-size: 13px; color: #756366;">📍 Location: ${location || 'Venue'}</p>
        </div>
        <p style="color: #555; line-height: 1.6; margin: 0 0 16px 0; font-size: 14px;">
          A Sheeba account has been created for you. Log in using the credentials below to start scanning:
        </p>
        <div style="background-color: #FAF7F5; border: 1px solid #E8DDD7; border-radius: 12px; padding: 18px; margin: 20px 0;">
          <p style="margin: 0 0 10px 0; font-size: 14px; color: #2D1F23;">
            <strong>Email:</strong> <span style="font-family: monospace; color: #63474D;">${toEmail}</span>
          </p>
          <p style="margin: 0; font-size: 14px; color: #2D1F23;">
            <strong>Temporary Password:</strong>
            <code style="font-family: 'SF Mono', Consolas, Monaco, monospace; font-size: 15px; font-weight: bold; background-color: #FFFFFF; padding: 4px 10px; border-radius: 6px; border: 1px solid #E8DDD7; color: #63474D; display: inline-block; margin-left: 6px;">${initialPassword}</code>
          </p>
        </div>
        <div style="margin: 24px 0; text-align: center;">
          <a href="${loginUrl}" style="background-color: #63474D; color: #ffffff; padding: 12px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px; display: inline-block;">
            Log In to Sheeba
          </a>
        </div>
        <p style="font-size: 12px; color: #756366; line-height: 1.5; margin: 16px 0 0 0; text-align: center;">
          💡 Tip: You can easily copy your temporary password above and sign in at the gate using your mobile phone camera.
        </p>
      </div>
      <p style="font-size: 11px; color: #99878B; text-align: center; margin-top: 24px; line-height: 1.4;">
        Sheeba Platform • Ethiopian Tech Community Credentials<br />
        Addis Ababa, Ethiopia
      </p>
    </div>
  `;

  await dispatchEmail(toEmail, subject, htmlBody, fullName);
}

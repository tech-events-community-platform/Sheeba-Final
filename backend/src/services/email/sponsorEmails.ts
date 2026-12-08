import { getFrontendUrl } from '../../config/env';
import { dispatchEmail } from './emailClient';

export async function sendSponsorOtpEmail(toEmail: string, otpCode: string, fullName: string): Promise<void> {
  const expirationMinutes = parseInt(process.env.OTP_EXPIRATION_MINUTES || '3', 10);
  const subject = `Your Sheeba Password Reset Code: ${otpCode}`;
  const htmlBody = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; color: #2D1F23; background-color: #FAF7F5; border-radius: 20px; border: 1px solid #E8DDD7;">
      <div style="text-align: center; margin-bottom: 24px;">
        <span style="font-size: 20px; font-weight: bold; color: #63474D; letter-spacing: 1px;">SHEEBA SPONSOR PORTAL</span>
      </div>
      <h2 style="color: #2D1F23; font-size: 22px; margin-top: 0;">Password Reset Verification</h2>
      <p>Hello ${fullName || 'Partner'},</p>
      <p style="color: #555; line-height: 1.5;">You requested to reset your password for your Sheeba Sponsor Account. Use the 6-digit verification code below to complete the reset:</p>
      <div style="background-color: #FFFFFF; border: 2px dashed #63474D; border-radius: 12px; padding: 20px; text-align: center; margin: 28px 0;">
        <span style="font-family: monospace; font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #63474D;">${otpCode}</span>
        <p style="margin: 8px 0 0 0; font-size: 12px; color: #756366;">Valid for ${expirationMinutes} minutes</p>
      </div>
      <p style="font-size: 13px; color: #666; line-height: 1.5;">
        If you did not request this verification code, please ignore this email or contact support. Never share your OTP code with anyone.
      </p>
      <hr style="border: none; border-top: 1px solid #E8DDD7; margin: 28px 0;" />
      <p style="font-size: 11px; color: #99878B; text-align: center;">
        Sheeba Corporate Partnerships • Ethiopian Technology & Startup Ecosystem
      </p>
    </div>
  `;

  await dispatchEmail(toEmail, subject, htmlBody, fullName);
}

export async function sendSponsorApplicationReceivedEmail(
  toEmail: string,
  fullName: string,
  companyName: string
): Promise<void> {
  const subject = `Sponsor Application Received: ${companyName}`;
  const htmlBody = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; color: #2D1F23; background-color: #FAF7F5; border-radius: 20px; border: 1px solid #E8DDD7;">
      <h2 style="color: #63474D; font-size: 22px; margin-top: 0;">Sponsor Application Received</h2>
      <p>Hello ${fullName},</p>
      <p>Thank you for applying to partner with Sheeba on behalf of <strong>${companyName}</strong>.</p>
      <p>Your corporate sponsor application has been submitted and is currently being reviewed by the Sheeba Administration team. We review each sponsor profile to ensure aligned partnerships with tech events and hackathons across Ethiopia.</p>
      <div style="background-color: #FFFFFF; border: 1px solid #E8DDD7; border-radius: 12px; padding: 16px; margin: 20px 0;">
        <p style="margin: 4px 0; font-size: 13px;"><strong>Company:</strong> ${companyName}</p>
        <p style="margin: 4px 0; font-size: 13px;"><strong>Representative:</strong> ${fullName}</p>
        <p style="margin: 4px 0; font-size: 13px;"><strong>Status:</strong> Pending Administrator Review</p>
      </div>
      <p style="font-size: 13px; color: #555;">You will receive an email confirmation as soon as your account is approved and activated.</p>
      <p style="font-size: 12px; color: #756366; margin-top: 32px;">Sheeba Platform • Ethiopian Tech Community Credentials</p>
    </div>
  `;

  await dispatchEmail(toEmail, subject, htmlBody, fullName);
}

export async function sendSponsorApprovalEmail(
  toEmail: string,
  fullName: string,
  companyName: string
): Promise<void> {
  const subject = `🎉 Your Sheeba Sponsor Account Has Been Approved!`;
  const htmlBody = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; color: #2D1F23; background-color: #FAF7F5; border-radius: 20px; border: 1px solid #E8DDD7;">
      <h2 style="color: #2A7B5F; font-size: 22px; margin-top: 0;">Welcome, Corporate Partner!</h2>
      <p>Hello ${fullName},</p>
      <p>Great news! Your sponsor account for <strong>${companyName}</strong> has been approved by Sheeba Administration.</p>
      <p>You can now sign in to your dedicated Sponsor Dashboard to explore sponsorship opportunities, view verified attendee analytics, and collaborate with top tech community organizers.</p>
      <div style="margin: 28px 0;">
        <a href="${getFrontendUrl()}/sponsor/auth" style="background-color: #63474D; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 10px; font-weight: bold; display: inline-block;">
          Access Sponsor Dashboard
        </a>
      </div>
      <p style="font-size: 12px; color: #756366; margin-top: 32px;">Sheeba Platform • Ethiopian Tech Community Credentials</p>
    </div>
  `;

  await dispatchEmail(toEmail, subject, htmlBody, fullName);
}

export async function sendSponsorRejectionEmail(
  toEmail: string,
  fullName: string,
  companyName: string
): Promise<void> {
  const subject = `Update on Your Sheeba Sponsor Application`;
  const htmlBody = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; color: #2D1F23; background-color: #FAF7F5; border-radius: 20px; border: 1px solid #E8DDD7;">
      <h2 style="color: #63474D; font-size: 22px; margin-top: 0;">Sponsor Application Update</h2>
      <p>Hello ${fullName},</p>
      <p>Thank you for your interest in partnering with Sheeba for <strong>${companyName}</strong>.</p>
      <p>After review, the Sheeba Administration was unable to approve your application at this time. If you believe this was an error or would like to submit additional information regarding your organization, please contact us directly at <a href="mailto:partnerships@sheeba.et">partnerships@sheeba.et</a>.</p>
      <p style="font-size: 12px; color: #756366; margin-top: 32px;">Sheeba Platform • Ethiopian Tech Community Credentials</p>
    </div>
  `;

  await dispatchEmail(toEmail, subject, htmlBody, fullName);
}

export async function sendSponsorshipApplicationSubmittedEmail(
  toEmail: string,
  fullName: string,
  companyName: string,
  eventTitle: string,
  packageName?: string,
  pledgedAmount?: number
): Promise<void> {
  const subject = `Application Submitted: ${eventTitle} Sponsorship`;
  const formattedAmount = pledgedAmount ? `${pledgedAmount.toLocaleString()} ETB` : 'Flexible / Package standard';
  const htmlBody = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; color: #2D1F23; background-color: #FAF7F5; border-radius: 20px; border: 1px solid #E8DDD7;">
      <h2 style="color: #63474D; font-size: 22px; margin-top: 0;">Sponsorship Application Submitted</h2>
      <p>Hello ${fullName},</p>
      <p>Your formal sponsorship proposal for <strong>${eventTitle}</strong> on behalf of <strong>${companyName}</strong> has been received and queued for review.</p>
      <div style="background-color: #FFFFFF; border: 1px solid #E8DDD7; border-radius: 12px; padding: 18px; margin: 20px 0;">
        <p style="margin: 4px 0; font-size: 13px;"><strong>Event Pitch:</strong> ${eventTitle}</p>
        <p style="margin: 4px 0; font-size: 13px;"><strong>Selected Package:</strong> ${packageName || 'Custom Tier'}</p>
        <p style="margin: 4px 0; font-size: 13px;"><strong>Proposed Amount:</strong> ${formattedAmount}</p>
        <p style="margin: 4px 0; font-size: 13px;"><strong>Status:</strong> Under Sheeba Administration Review</p>
      </div>
      <p style="font-size: 13px; color: #555; line-height: 1.5;">Every sponsorship application undergoes manual administrator review to guarantee alignment and platform integrity. You will receive an immediate notification as soon as a decision is made.</p>
      <div style="margin: 24px 0;">
        <a href="${getFrontendUrl()}/sponsor/deals" style="background-color: #63474D; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 13px; display: inline-block;">
          View Submitted Application
        </a>
      </div>
      <p style="font-size: 12px; color: #756366; margin-top: 32px;">Sheeba Platform • Ethiopian Tech Community Credentials</p>
    </div>
  `;

  await dispatchEmail(toEmail, subject, htmlBody, fullName);
}

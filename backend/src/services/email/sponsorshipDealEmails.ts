import { getFrontendUrl } from '../../config/env';
import { dispatchEmail } from './emailClient';

export async function sendSponsorshipApplicationApprovedEmail(
  toEmail: string,
  fullName: string,
  companyName: string,
  eventTitle: string,
  packageName?: string,
  pledgedAmount?: number,
  organizerName?: string,
  organizerOrg?: string
): Promise<void> {
  const subject = `🎉 Sponsorship Application Approved: ${eventTitle}`;
  const formattedAmount = pledgedAmount ? `${pledgedAmount.toLocaleString()} ETB` : 'Agreed amount';
  const htmlBody = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; color: #2D1F23; background-color: #FAF7F5; border-radius: 20px; border: 1px solid #E8DDD7;">
      <h2 style="color: #2A7B5F; font-size: 22px; margin-top: 0;">Sponsorship Application Approved!</h2>
      <p>Hello ${fullName},</p>
      <p>Congratulations! Sheeba Administration has formally approved your sponsorship application for <strong>${eventTitle}</strong>.</p>
      <div style="background-color: #FFFFFF; border: 1px solid #E8DDD7; border-radius: 12px; padding: 18px; margin: 20px 0;">
        <p style="margin: 4px 0; font-size: 13px;"><strong>Event Pitch:</strong> ${eventTitle}</p>
        <p style="margin: 4px 0; font-size: 13px;"><strong>Package:</strong> ${packageName || 'Approved Tier'}</p>
        <p style="margin: 4px 0; font-size: 13px;"><strong>Pledged Amount:</strong> ${formattedAmount}</p>
        <p style="margin: 4px 0; font-size: 13px;"><strong>Organizer:</strong> ${organizerOrg || organizerName || 'Event Host'}</p>
        <p style="margin: 4px 0; font-size: 13px; color: #2A7B5F;"><strong>Status:</strong> Approved</p>
      </div>
      <p style="font-size: 13px; color: #555; line-height: 1.5;">The event organizer has been notified of your sponsorship and can now access your corporate representative details to coordinate deliverables and event logistics.</p>
      <div style="margin: 24px 0;">
        <a href="${getFrontendUrl()}/sponsor/deals" style="background-color: #63474D; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 13px; display: inline-block;">
          Access Deal Pipeline
        </a>
      </div>
      <p style="font-size: 12px; color: #756366; margin-top: 32px;">Sheeba Platform • Ethiopian Tech Community Credentials</p>
    </div>
  `;

  await dispatchEmail(toEmail, subject, htmlBody, fullName);
}

export async function sendOrganizerSponsorApprovedNotificationEmail(
  toEmail: string,
  organizerName: string,
  eventTitle: string,
  sponsorCompanyName: string,
  sponsorRepName: string,
  sponsorEmail: string,
  sponsorPhone?: string,
  packageName?: string,
  pledgedAmount?: number,
  proposalMessage?: string
): Promise<void> {
  const subject = `✨ New Approved Sponsor for ${eventTitle}: ${sponsorCompanyName}`;
  const formattedAmount = pledgedAmount ? `${pledgedAmount.toLocaleString()} ETB` : 'Pledged package tier';
  const htmlBody = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; color: #2D1F23; background-color: #FAF7F5; border-radius: 20px; border: 1px solid #E8DDD7;">
      <h2 style="color: #63474D; font-size: 22px; margin-top: 0;">New Approved Sponsor!</h2>
      <p>Hello ${organizerName},</p>
      <p>Great news! Sheeba Administration has reviewed and approved a corporate sponsor for your pitch <strong>${eventTitle}</strong>.</p>
      <div style="background-color: #FFFFFF; border: 1px solid #E8DDD7; border-radius: 12px; padding: 18px; margin: 20px 0;">
        <p style="margin: 4px 0; font-size: 13px;"><strong>Sponsor Company:</strong> ${sponsorCompanyName}</p>
        <p style="margin: 4px 0; font-size: 13px;"><strong>Representative:</strong> ${sponsorRepName}</p>
        <p style="margin: 4px 0; font-size: 13px;"><strong>Contact Email:</strong> <a href="mailto:${sponsorEmail}" style="color: #63474D;">${sponsorEmail}</a></p>
        ${sponsorPhone ? `<p style="margin: 4px 0; font-size: 13px;"><strong>Phone:</strong> ${sponsorPhone}</p>` : ''}
        <p style="margin: 4px 0; font-size: 13px;"><strong>Package:</strong> ${packageName || 'Standard'}</p>
        <p style="margin: 4px 0; font-size: 13px;"><strong>Pledged Amount:</strong> ${formattedAmount}</p>
        ${proposalMessage ? `<div style="margin-top: 10px; padding-top: 10px; border-top: 1px dashed #E8DDD7;"><p style="margin: 2px 0; font-size: 12px; color: #555;"><strong>Proposal Note:</strong></p><p style="margin: 4px 0; font-size: 12px; font-style: italic; color: #333;">"${proposalMessage}"</p></div>` : ''}
      </div>
      <p style="font-size: 13px; color: #555; line-height: 1.5;">You can now reach out directly to coordinate brand placements, stage mentions, and logistics for your upcoming event.</p>
      <div style="margin: 24px 0;">
        <a href="${getFrontendUrl()}/organizer/pitches" style="background-color: #63474D; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 13px; display: inline-block;">
          View Pitch & Sponsors
        </a>
      </div>
      <p style="font-size: 12px; color: #756366; margin-top: 32px;">Sheeba Platform • Ethiopian Tech Community Credentials</p>
    </div>
  `;

  await dispatchEmail(toEmail, subject, htmlBody, organizerName);
}

export async function sendSponsorshipApplicationRejectedEmail(
  toEmail: string,
  fullName: string,
  companyName: string,
  eventTitle: string,
  packageName?: string,
  rejectionReason?: string
): Promise<void> {
  const subject = `Update Regarding Your Sponsorship Application: ${eventTitle}`;
  const htmlBody = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; color: #2D1F23; background-color: #FAF7F5; border-radius: 20px; border: 1px solid #E8DDD7;">
      <h2 style="color: #63474D; font-size: 22px; margin-top: 0;">Sponsorship Application Update</h2>
      <p>Hello ${fullName},</p>
      <p>Thank you for submitting a sponsorship application for <strong>${eventTitle}</strong> on behalf of <strong>${companyName}</strong>.</p>
      <p>After careful administrator review, your application for the <strong>${packageName || 'selected package'}</strong> could not be approved at this time.</p>
      <div style="background-color: #FFFFFF; border: 1px solid #FFA686; border-radius: 12px; padding: 18px; margin: 20px 0;">
        <p style="margin: 0 0 6px 0; font-size: 13px; font-weight: bold; color: #A83232;">Administrator Review Feedback:</p>
        <p style="margin: 0; font-size: 13px; color: #444; line-height: 1.5; font-style: italic;">"${rejectionReason || 'Application does not meet current pitch criteria or package availability.'}"</p>
      </div>
      <p style="font-size: 13px; color: #555; line-height: 1.5;">You are welcome to revise your proposal and submit a new application for this pitch, or explore other tech events and hackathons open on the marketplace.</p>
      <div style="margin: 24px 0;">
        <a href="${getFrontendUrl()}/sponsor/explore" style="background-color: #63474D; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 13px; display: inline-block;">
          Explore Other Pitches
        </a>
      </div>
      <p style="font-size: 12px; color: #756366; margin-top: 32px;">Sheeba Platform • Ethiopian Tech Community Credentials</p>
    </div>
  `;

  await dispatchEmail(toEmail, subject, htmlBody, fullName);
}

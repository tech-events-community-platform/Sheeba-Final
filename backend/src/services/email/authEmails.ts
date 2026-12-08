import { getFrontendUrl } from '../../config/env';
import { dispatchEmail } from './emailClient';

export async function sendAttendeeRegistrationOtpEmail(
  toEmail: string,
  otpCode: string,
  fullName?: string
): Promise<void> {
  const expirationMinutes = parseInt(process.env.OTP_EXPIRATION_MINUTES || '3', 10);
  const subject = 'Verify your Sheeba account';
  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; color: #2D1F23; background-color: #FAF7F5; border-radius: 20px; border: 1px solid #E8DDD7;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #63474D; font-size: 26px; margin: 0; font-weight: 800; letter-spacing: -0.5px;">Sheeba</h1>
        <p style="font-size: 13px; color: #756366; margin: 4px 0 0 0;">Event Organization & Verifiable Credentials</p>
      </div>
      <div style="background-color: #FFFFFF; border: 1px solid #E8DDD7; border-radius: 16px; padding: 28px; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
        <h2 style="color: #2D1F23; font-size: 20px; margin-top: 0; margin-bottom: 12px;">Verify your email address</h2>
        <p style="color: #555; line-height: 1.6; margin: 0 0 20px 0; font-size: 14px;">Hello ${fullName || 'Attendee'},</p>
        <p style="color: #555; line-height: 1.6; margin: 0 0 20px 0; font-size: 14px;">
          Thank you for creating an account with Sheeba. Please use the 6-digit verification code below to complete your attendee registration:
        </p>
        <div style="background-color: #FAF7F5; border: 2px dashed #63474D; border-radius: 12px; padding: 20px; text-align: center; margin: 24px 0;">
          <span style="font-family: 'SF Mono', Consolas, Monaco, monospace; font-size: 38px; font-weight: 800; letter-spacing: 10px; color: #63474D; display: inline-block;">
            ${otpCode}
          </span>
          <p style="margin: 8px 0 0 0; font-size: 12px; color: #AA767C; font-weight: 600;">
            ⏱️ This code will expire in ${expirationMinutes} minutes.
          </p>
        </div>
        <div style="background-color: #FFF8F6; border-left: 4px solid #FFA686; padding: 12px 16px; border-radius: 4px; margin: 20px 0;">
          <p style="margin: 0; font-size: 12px; color: #63474D; line-height: 1.5;">
            <strong>Security Notice:</strong> For your security, never share this verification code with anyone. Sheeba team members will never ask for your code.
          </p>
        </div>
        <p style="font-size: 13px; color: #756366; line-height: 1.5; margin: 20px 0 0 0;">
          If you did not attempt to register on Sheeba, you can safely ignore this email.
        </p>
      </div>
      <p style="font-size: 11px; color: #99878B; text-align: center; margin-top: 28px; line-height: 1.4;">
        Sheeba Platform • Ethiopian Tech Community Credentials<br />
        Addis Ababa, Ethiopia
      </p>
    </div>
  `;

  await dispatchEmail(toEmail, subject, htmlBody, fullName);
}

export async function sendForgotPasswordOtpEmail(
  toEmail: string,
  otpCode: string,
  fullName?: string
): Promise<void> {
  const expirationMinutes = parseInt(process.env.OTP_EXPIRATION_MINUTES || '3', 10);
  const subject = 'Reset your Sheeba password';
  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; color: #2D1F23; background-color: #FAF7F5; border-radius: 20px; border: 1px solid #E8DDD7;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #63474D; font-size: 26px; margin: 0; font-weight: 800; letter-spacing: -0.5px;">Sheeba</h1>
        <p style="font-size: 13px; color: #756366; margin: 4px 0 0 0;">Event Organization & Verifiable Credentials</p>
      </div>
      <div style="background-color: #FFFFFF; border: 1px solid #E8DDD7; border-radius: 16px; padding: 28px; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
        <h2 style="color: #2D1F23; font-size: 20px; margin-top: 0; margin-bottom: 12px;">Reset your password</h2>
        <p style="color: #555; line-height: 1.6; margin: 0 0 20px 0; font-size: 14px;">Hello ${fullName || 'User'},</p>
        <p style="color: #555; line-height: 1.6; margin: 0 0 20px 0; font-size: 14px;">
          We received a request to reset the password for your Sheeba account. Use the 6-digit verification code below to verify your identity and choose a new password:
        </p>
        <div style="background-color: #FAF7F5; border: 2px dashed #63474D; border-radius: 12px; padding: 20px; text-align: center; margin: 24px 0;">
          <span style="font-family: 'SF Mono', Consolas, Monaco, monospace; font-size: 38px; font-weight: 800; letter-spacing: 10px; color: #63474D; display: inline-block;">
            ${otpCode}
          </span>
          <p style="margin: 8px 0 0 0; font-size: 12px; color: #AA767C; font-weight: 600;">
            ⏱️ This code will expire in ${expirationMinutes} minutes.
          </p>
        </div>
        <div style="background-color: #FFF8F6; border-left: 4px solid #FFA686; padding: 12px 16px; border-radius: 4px; margin: 20px 0;">
          <p style="margin: 0; font-size: 12px; color: #63474D; line-height: 1.5;">
            <strong>Security Notice:</strong> If you did not request a password reset, you can safely ignore this email. Never share your verification code with anyone.
          </p>
        </div>
      </div>
      <p style="font-size: 11px; color: #99878B; text-align: center; margin-top: 28px; line-height: 1.4;">
        Sheeba Platform • Ethiopian Tech Community Credentials<br />
        Addis Ababa, Ethiopia
      </p>
    </div>
  `;

  await dispatchEmail(toEmail, subject, htmlBody, fullName);
}

export async function sendPasswordChangedNotificationEmail(toEmail: string, fullName?: string): Promise<void> {
  const subject = 'Your Sheeba password has been changed';
  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; color: #2D1F23; background-color: #FAF7F5; border-radius: 20px; border: 1px solid #E8DDD7;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #63474D; font-size: 26px; margin: 0; font-weight: 800; letter-spacing: -0.5px;">Sheeba</h1>
        <p style="font-size: 13px; color: #756366; margin: 4px 0 0 0;">Event Organization & Verifiable Credentials</p>
      </div>
      <div style="background-color: #FFFFFF; border: 1px solid #E8DDD7; border-radius: 16px; padding: 28px; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
        <h2 style="color: #2D1F23; font-size: 20px; margin-top: 0; margin-bottom: 12px;">Password Changed Successfully</h2>
        <p style="color: #555; line-height: 1.6; margin: 0 0 20px 0; font-size: 14px;">Hello ${fullName || 'User'},</p>
        <p style="color: #555; line-height: 1.6; margin: 0 0 20px 0; font-size: 14px;">
          This email confirms that the password for your Sheeba account has been successfully changed. You can now use your new password to log in.
        </p>
        <div style="margin: 24px 0; text-align: center;">
          <a href="${getFrontendUrl()}/login" style="background-color: #63474D; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            Sign In to Sheeba
          </a>
        </div>
        <div style="background-color: #FFF8F6; border-left: 4px solid #FFA686; padding: 12px 16px; border-radius: 4px; margin: 20px 0;">
          <p style="margin: 0; font-size: 12px; color: #63474D; line-height: 1.5;">
            <strong>Security Notice:</strong> If you did not make this change, please contact Sheeba support immediately to secure your account.
          </p>
        </div>
      </div>
      <p style="font-size: 11px; color: #99878B; text-align: center; margin-top: 28px; line-height: 1.4;">
        Sheeba Platform • Ethiopian Tech Community Credentials<br />
        Addis Ababa, Ethiopia
      </p>
    </div>
  `;

  await dispatchEmail(toEmail, subject, htmlBody, fullName);
}

export async function sendWelcomeEmail(toEmail: string, fullName: string): Promise<void> {
  const subject = 'Welcome to Sheeba!';
  const htmlBody = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #2D1F23; background-color: #FAF7F5; border-radius: 16px;">
      <h1 style="color: #63474D; font-size: 24px; margin-bottom: 16px;">Welcome to Sheeba!</h1>
      <p>Hello ${fullName},</p>
      <p>Your attendee account has been verified and created successfully.</p>
      <p>Sheeba is an event platform for verifiable attendance credentials and community tech events in Ethiopia.</p>
      <div style="margin: 24px 0;">
        <a href="${getFrontendUrl()}/app" style="background-color: #63474D; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
          Open Your Sheeba Dashboard
        </a>
      </div>
      <p style="font-size: 12px; color: #756366; margin-top: 32px;">Sheeba Platform • Ethiopian Tech Community Credentials</p>
    </div>
  `;

  await dispatchEmail(toEmail, subject, htmlBody, fullName);
}

export async function sendPasswordResetEmail(toEmail: string, resetToken: string, fullName: string): Promise<void> {
  const resetUrl = `${getFrontendUrl()}/reset-password?token=${resetToken}`;
  const subject = 'Reset Your Sheeba Password';
  const htmlBody = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #2D1F23; background-color: #FAF7F5; border-radius: 16px;">
      <h2 style="color: #63474D;">Password Reset Request</h2>
      <p>Hello ${fullName},</p>
      <p>We received a request to reset your Sheeba account password. Click the link below to choose a new password:</p>
      <p style="margin: 24px 0;">
        <a href="${resetUrl}" style="background-color: #63474D; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
          Reset Password
        </a>
      </p>
      <p style="font-size: 12px; color: #756366;">This link expires in 1 hour. If you did not make this request, you can safely ignore this email.</p>
    </div>
  `;

  await dispatchEmail(toEmail, subject, htmlBody, fullName);
}

export interface EmailAttachment {
  name: string;
  content: string;
  cid?: string;
  type?: string;
}

export interface MockDispatchedEmail {
  to: string;
  subject: string;
  html: string;
  recipientName?: string;
  replyTo?: { email: string; name?: string };
  attachments?: EmailAttachment[];
  timestamp: Date;
}

export const emailTestState: { mockDispatchedEmails: MockDispatchedEmail[] } = {
  mockDispatchedEmails: [],
};

export function clearMockDispatchedEmails(): void {
  emailTestState.mockDispatchedEmails = [];
}

export function buildQrAttachment(
  ticketCode?: string,
  qrDataUrl?: string
): { qrCid: string; attachments: EmailAttachment[] } {
  const cleanTicketCode = (ticketCode || 'PASS').replace(/[^a-zA-Z0-9_-]/g, '');
  const qrCid = `qr-ticket-${cleanTicketCode}.png`;
  const attachments: EmailAttachment[] = [];

  if (qrDataUrl) {
    const base64Content = qrDataUrl.replace(/^data:image\/[a-z]+;base64,/, '');
    attachments.push({
      name: qrCid,
      content: base64Content,
      cid: qrCid,
      type: 'image/png',
    });
  }

  return { qrCid, attachments };
}

export async function dispatchEmail(
  to: string,
  subject: string,
  html: string,
  recipientName?: string,
  replyTo?: { email: string; name?: string },
  attachments?: EmailAttachment[]
): Promise<void> {
  if (process.env.NODE_ENV === 'test') {
    console.log(`[EmailService] 🧪 [TEST MOCK] Simulated email to: ${to} | Subject: "${subject}"`);
    emailTestState.mockDispatchedEmails.push({
      to,
      subject,
      html,
      recipientName,
      replyTo,
      attachments: attachments || [],
      timestamp: new Date(),
    });
    return;
  }

  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL || 'sheebanet.events@gmail.com';
  const senderName = process.env.BREVO_SENDER_NAME || 'Sheeba';

  console.log(`\n======================================================`);
  console.log(`[EmailService] 📧 Dispatching Email to: ${to}`);
  console.log(`[EmailService] 📋 Subject: ${subject}`);
  console.log(`[EmailService] 🚀 Provider: Brevo (Sender: ${senderName} <${senderEmail}>)`);
  if (replyTo) {
    console.log(`[EmailService] ↩️ Reply-To: ${replyTo.name || replyTo.email} <${replyTo.email}>`);
  }
  console.log(`======================================================\n`);

  if (!apiKey) {
    const errorMsg = 'Email delivery failed: BREVO_API_KEY is not configured on the backend.';
    console.warn(`[EmailService] ⚠️ ${errorMsg}`);
    throw new Error('Email service is temporarily unavailable. Please try again later.');
  }

  try {
    const payload: any = {
      sender: { name: senderName, email: senderEmail },
      to: [{ email: to, name: recipientName || to }],
      subject,
      htmlContent: html,
    };

    if (replyTo && replyTo.email) {
      payload.replyTo = { email: replyTo.email, name: replyTo.name || replyTo.email };
    }

    if (attachments && attachments.length > 0) {
      payload.attachment = attachments.map((att) => ({
        name: att.name,
        content: att.content,
      }));
    }

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'api-key': apiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.warn(
        `[EmailService] ⚠️ Brevo API responded with error status ${response.status}:`,
        (errorData as any)?.message || response.statusText
      );
      throw new Error((errorData as any)?.message || 'Failed to deliver email through Brevo service.');
    }

    const resJson: any = await response.json().catch(() => ({}));
    console.log(`[EmailService] ✅ Email successfully delivered via Brevo (MessageId: ${resJson.messageId || 'OK'}) to ${to}`);
  } catch (error: any) {
    console.warn(`[EmailService] ⚠️ Brevo email dispatch error:`, error?.message || error);
    throw error;
  }
}

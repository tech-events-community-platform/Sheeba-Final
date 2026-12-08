export interface VerifiedScannerResult {
  ticket: {
    id: string;
    ticketCode: string;
    status: string;
    rawStatus: string;
    expiresAt?: string;
    isPaid: boolean;
    ticketPrice: number;
    currency: string;
  };
  attendee: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    avatarUrl?: string;
    organization?: string;
    registrationDate: string;
    answers: Record<string, string>;
  };
  checkIn: {
    id: string;
    approvedAt: string;
    approvedBy: string;
  } | null;
  hasAttendedBadge: boolean;
  isExpired: boolean;
  isCancelled: boolean;
  canCheckIn: boolean;
  canUndo: boolean;
  message?: string;
}

export interface SearchAttendeeItem {
  id: string;
  attendeeId: string;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  ticketCode?: string;
  ticketStatus?: string;
  isCheckedIn: boolean;
  checkInTime?: string;
  registrationDate: string;
  hasAttendedBadge: boolean;
  answers: Record<string, string>;
}

export function extractTicketTokenOrCode(scannedText: string): string {
  const text = (scannedText || '').trim();
  if (!text) return '';

  const tokenParamMatch = text.match(/token=([^&\s\n\r]+)/i);
  if (tokenParamMatch) return decodeURIComponent(tokenParamMatch[1]);

  const tokenLabelMatch = text.match(/Token:\s*([^\s\n\r]+)/i);
  if (tokenLabelMatch) return tokenLabelMatch[1].trim();

  const codeParamMatch = text.match(/code=([^&\s\n\r]+)/i);
  if (codeParamMatch) return decodeURIComponent(codeParamMatch[1]);

  const codeLabelMatch = text.match(/(?:Ticket Code|Ticket|Code|Pass Code):\s*([^\s\n\r]+)/i);
  if (codeLabelMatch) return codeLabelMatch[1].trim();

  const shbMatch = text.match(/SHB-[A-Z0-9]+-[0-9]{4}/i);
  if (shbMatch) return shbMatch[0].trim();

  if (text.startsWith('http://') || text.startsWith('https://')) {
    try {
      const parsedUrl = new URL(text);
      const token = parsedUrl.searchParams.get('token');
      const code = parsedUrl.searchParams.get('code');
      if (token) return token;
      if (code) return code;
    } catch {}
  }
  return text;
}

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

export interface ScannedAttendeeItem {
  id: string;
  attendeeName: string;
  attendeeEmail?: string;
  ticketCode?: string;
  approvedAt: string;
}

export interface ScannerAttendanceData {
  isEventToday: boolean;
  isEventPassed: boolean;
  totalScannedCount: number;
  attendees: ScannedAttendeeItem[];
  privacyNotice?: string;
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

export function playScannerAudioFeedback(
  type: 'success' | 'duplicate' | 'error',
  soundEnabled: boolean
) {
  if (!soundEnabled) return;
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'success') {
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } else if (type === 'duplicate') {
      osc.frequency.setValueAtTime(554.37, ctx.currentTime);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } else {
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    }
  } catch {}

  if (navigator.vibrate) {
    try {
      navigator.vibrate(type === 'success' ? [50] : [100, 50, 100]);
    } catch {}
  }
}

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { api } from '../../../services/api';

export function useVerifyTicket() {
  const [searchParams] = useSearchParams();
  const tokenParam = searchParams.get('token') || '';
  const codeParam = searchParams.get('code') || '';
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [verificationData, setVerificationData] = useState<any | null>(null);
  const [isMarkingAttended, setIsMarkingAttended] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const playAudioFeedback = useCallback((type: 'success' | 'error') => {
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
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } else {
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      }
    } catch {}

    if (navigator.vibrate) {
      try {
        navigator.vibrate(type === 'success' ? [60] : [120, 60, 120]);
      } catch {}
    }
  }, []);

  const loadTicket = useCallback(async () => {
    const rawTarget = tokenParam || codeParam;
    if (!rawTarget) {
      setError('No ticket token or code provided in the scan URL.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await api.checkIn.getTicketVerification(rawTarget);
      setVerificationData(data);
    } catch (err: any) {
      console.error('Failed to verify ticket:', err);
      setError(
        err.data?.message ||
        err.message ||
        'Unable to verify this ticket. It may be invalid or expired.'
      );
    } finally {
      setLoading(false);
    }
  }, [tokenParam, codeParam]);

  useEffect(() => {
    loadTicket();
  }, [loadTicket]);

  const handleMarkAttended = async () => {
    if (!verificationData || !verificationData.event || !verificationData.attendee) return;

    setIsMarkingAttended(true);
    setSuccessMessage(null);

    try {
      await api.checkIn.markAttended({
        eventId: verificationData.event.id,
        attendeeId: verificationData.attendee.id,
        notes: 'Verified via QR Code Camera Scan',
      });

      playAudioFeedback('success');
      setSuccessMessage(
        `Attendance confirmed! Verified Attended badge awarded to ${verificationData.attendee.name}.`
      );

      setVerificationData((prev: any) => {
        if (!prev) return null;
        return {
          ...prev,
          ticket: { ...prev.ticket, status: 'CHECKED_IN' },
          checkIn: {
            id: 'ci-' + Date.now(),
            approvedAt: new Date().toISOString(),
            approvedByName: user?.name || 'Event Organizer',
          },
          hasAttendedBadge: true,
          isAlreadyCheckedIn: true,
          canCheckIn: false,
        };
      });

      const targetAttendeeId = verificationData.attendee.id;
      setTimeout(() => {
        navigate(`/profile/${targetAttendeeId}`);
      }, 900);
    } catch (err: any) {
      playAudioFeedback('error');
      alert(err.data?.message || err.message || 'Failed to mark attendance.');
    } finally {
      setIsMarkingAttended(false);
    }
  };

  return {
    user,
    loading,
    error,
    verificationData,
    isMarkingAttended,
    successMessage,
    handleMarkAttended,
  };
}

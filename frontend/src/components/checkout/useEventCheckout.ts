import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import type { Event, PaymentDestination } from '../../types/event';
import type { User } from '../../types/user';
import type { Ticket } from '../../types/ticket';
import { uploadToCloudinary } from '../../utils/cloudinary';
import { validateForm } from '../../utils/validation';
import { eventRegistrationCheckoutSchema } from '../../schemas/event.schema';
import { switchRoleSchema } from '../../schemas/auth.schema';
import { populateAnalyticsKeys, validateCheckoutQuestions } from './checkoutHelpers';
import { useCheckoutPayment } from './useCheckoutPayment';

export function useEventCheckout() {
  const { token, id } = useParams<{ token?: string; id?: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, register, switchRole } = useAuth();

  const [event, setEvent] = useState<Event | null>(null);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAlreadyRegistered, setIsAlreadyRegistered] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPassword, setGuestPassword] = useState('');
  const [confirmedEmail, setConfirmedEmail] = useState('');

  const [organizerSwitchPassword, setOrganizerSwitchPassword] = useState('');
  const [isSwitchingRole, setIsSwitchingRole] = useState(false);
  const [switchError, setSwitchError] = useState<string | null>(null);

  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPendingApproval, setIsPendingApproval] = useState(false);
  const [isRejected, setIsRejected] = useState(false);
  const [verificationStatusText, setVerificationStatusText] = useState<string | null>(null);

  const pay = useCheckoutPayment(setErrorMsg);

  const effectiveQuestions = useMemo(() => {
    if (!event) return [];
    if (event.customQuestions && event.customQuestions.length > 0) return event.customQuestions;
    return [];
  }, [event]);

  useEffect(() => {
    const fetchEventAndStatus = async () => {
      setLoading(true);
      try {
        const fetched = token
          ? await api.events.getByShareToken(token)
          : id
          ? await api.events.getById(id)
          : null;
        setEvent(fetched);

        if (fetched && user) {
          try {
            const userTicket = await api.registration.getTicketByEvent(fetched.id, user.id);
            if (userTicket) {
              setConfirmedEmail(user.email);
              if (userTicket.isPending || userTicket.approvalStatus === 'pending') {
                setIsPendingApproval(true);
                setIsAlreadyRegistered(true);
              } else if (userTicket.approvalStatus === 'rejected') {
                setIsRejected(true);
                setIsAlreadyRegistered(true);
              } else {
                setTicket(userTicket);
                setIsAlreadyRegistered(true);
              }
            }
          } catch {}
        }
      } catch (e) {
        console.error('Failed to load event:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchEventAndStatus();
  }, [token, id, user]);

  const handleOrganizerSwitchToAttendee = async () => {
    const roleValidation = validateForm(switchRoleSchema, { switchPassword: organizerSwitchPassword });
    if (!roleValidation.success) {
      setSwitchError(roleValidation.error);
      return;
    }
    setIsSwitchingRole(true);
    setSwitchError(null);
    try {
      await switchRole('ATTENDEE', organizerSwitchPassword);
      setOrganizerSwitchPassword('');
    } catch (err: any) {
      setSwitchError(err.message || 'Authentication failed. Please verify your password.');
    } finally {
      setIsSwitchingRole(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!event) return;

    let attendeeToRegister: User;
    if (isAuthenticated && user) {
      if (user.role === 'ORGANIZER') {
        setErrorMsg('Please confirm your password above to switch to your Attendee profile before submitting registration.');
        return;
      }
      attendeeToRegister = user;
    } else {
      const guestValidation = validateForm(eventRegistrationCheckoutSchema, {
        isAuthenticated, guestName, guestEmail, guestPassword,
      });
      if (!guestValidation.success) { setErrorMsg(guestValidation.error); return; }
      try {
        await register({ email: guestEmail.trim(), password: guestPassword, full_name: guestName.trim(), role: 'ATTENDEE' });
        sessionStorage.setItem('sheeba_pending_otp_email', guestEmail.trim());
        sessionStorage.setItem('sheeba_pending_otp_redirect', window.location.pathname);
        navigate('/verify-otp', { state: { email: guestEmail.trim(), redirect: window.location.pathname } });
        return;
      } catch (regErr: any) {
        if (regErr.message?.includes('already registered') || regErr.status === 409 || regErr.statusCode === 409) {
          setErrorMsg('An account with this email already exists. Please sign in to register for this event.');
        } else {
          setErrorMsg(regErr.message || 'Failed to create attendee account.');
        }
        return;
      }
    }

    const questionErr = validateCheckoutQuestions(effectiveQuestions, answers);
    if (questionErr) { setErrorMsg(questionErr); return; }
    populateAnalyticsKeys(effectiveQuestions, answers);

    if (event.isPaid && !event.requiresApproval) {
      if (pay.paymentOption === 'reference' && !pay.paymentReference.trim()) {
        setErrorMsg('Please enter your transaction reference code or bank confirmation URL.'); return;
      }
      if (pay.paymentOption === 'screenshot' && !pay.screenshotBase64 && !pay.screenshotFile) {
        setErrorMsg('Please upload a clear screenshot of your bank transfer receipt.'); return;
      }
    }

    setIsSubmitting(true);
    if (event.isPaid && !event.requiresApproval) setVerificationStatusText('Verifying payment with bank network via Links.et...');

    try {
      let finalScreenshotUrl = pay.screenshotUrl;
      if (event.isPaid && !event.requiresApproval && pay.paymentOption === 'screenshot' && pay.screenshotFile && !finalScreenshotUrl) {
        try { finalScreenshotUrl = await uploadToCloudinary(pay.screenshotFile); pay.setScreenshotUrl(finalScreenshotUrl); } catch {}
      }
      const destinations: PaymentDestination[] = event.paymentMethods?.length ? event.paymentMethods : [];
      const effectiveProvider = destinations[pay.selectedDestinationIndex]?.provider || pay.selectedPayment;

      const res = await api.registration.registerForEvent({
        eventId: event.id, attendee: attendeeToRegister, answers,
        paymentReference: event.isPaid && !event.requiresApproval && pay.paymentOption === 'reference' ? pay.paymentReference.trim() : undefined,
        paymentMethod: effectiveProvider,
        screenshotUrl: event.isPaid && !event.requiresApproval && pay.paymentOption === 'screenshot' ? finalScreenshotUrl || undefined : undefined,
        screenshotBase64: event.isPaid && !event.requiresApproval && pay.paymentOption === 'screenshot' ? pay.screenshotBase64 || undefined : undefined,
      });

      if (res.ticket) { setConfirmedEmail(attendeeToRegister.email); setTicket(res.ticket); setIsAlreadyRegistered(true); setIsConfirmed(true); }
      else if (res.isPendingApproval || res.approvalStatus === 'pending') { setConfirmedEmail(attendeeToRegister.email); setIsPendingApproval(true); setIsAlreadyRegistered(true); setIsConfirmed(true); }
    } catch (err: any) {
      const msg = err.message || 'Registration failed.';
      setErrorMsg(msg);
      if (msg.includes('already registered')) {
        setConfirmedEmail(attendeeToRegister.email); setIsAlreadyRegistered(true); setIsConfirmed(true);
        try {
          const userTicket = await api.registration.getTicketByEvent(event.id, attendeeToRegister.id);
          if (userTicket) {
            if (userTicket.isPending || userTicket.approvalStatus === 'pending') setIsPendingApproval(true);
            else if (userTicket.approvalStatus === 'rejected') setIsRejected(true);
            else setTicket(userTicket);
          }
        } catch {}
      }
    } finally {
      setIsSubmitting(false); setVerificationStatusText(null);
    }
  };

  return {
    token, locationPathname: location.pathname, user, isAuthenticated, event, ticket, loading,
    isAlreadyRegistered, isConfirmed, guestName, setGuestName, guestEmail, setGuestEmail,
    guestPassword, setGuestPassword, confirmedEmail, organizerSwitchPassword,
    setOrganizerSwitchPassword, isSwitchingRole, switchError, answers,
    handleAnswerChange: (qId: string, val: any) => setAnswers((p) => ({ ...p, [qId]: val })),
    isSubmitting, errorMsg, isPendingApproval, isRejected, verificationStatusText,
    effectiveQuestions, handleOrganizerSwitchToAttendee, handleSubmit,
    ...pay,
  };
}

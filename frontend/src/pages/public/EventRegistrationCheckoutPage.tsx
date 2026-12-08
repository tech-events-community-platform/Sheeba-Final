import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Clock, RefreshCw } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { getCalendarTile, isEventPassed } from '../../utils/date';
import { useEventCheckout } from '../../components/checkout/useEventCheckout';
import {
  ApplicationRejectedView,
  EventNotFoundView,
  EventPassedView,
} from '../../components/checkout/CheckoutStatusViews';
import {
  ConfirmedTicketView,
  PendingApprovalView,
} from '../../components/checkout/CheckoutConfirmationViews';
import { CheckoutAttendeeSection } from '../../components/checkout/CheckoutAttendeeSection';
import { CheckoutQuestionsSection } from '../../components/checkout/CheckoutQuestionsSection';
import { CheckoutPaymentSection } from '../../components/checkout/CheckoutPaymentSection';

export { SHEEBA_ROLES, SHEEBA_GOALS } from '../../components/checkout/checkoutHelpers';

export const EventRegistrationCheckoutPage: React.FC = () => {
  const c = useEventCheckout();

  if (c.loading) {
    return (
      <div className="max-w-2xl mx-auto py-20 px-4">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-black/10 w-1/3 rounded-xl" />
          <div className="h-64 bg-black/5 rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!c.event) return <EventNotFoundView />;

  const cal = getCalendarTile(c.event.date);
  const backUrl = `/e/${c.token || c.event.shareLinkToken || c.event.id}`;
  const isPassed = Boolean(c.event.isPassed || isEventPassed(c.event.date || (c.event as any).rawDate));
  const recipientEmail = c.confirmedEmail || c.user?.email || 'your email';

  if (!c.isAlreadyRegistered && isPassed) {
    return (
      <EventPassedView weekday={cal.weekday} fullDate={cal.fullDate} rawDate={c.event.date} backUrl={backUrl} />
    );
  }
  if (c.isRejected) return <ApplicationRejectedView eventTitle={c.event.title} backUrl={backUrl} />;
  if (c.isPendingApproval) {
    return (
      <PendingApprovalView event={c.event} weekday={cal.weekday} fullDate={cal.fullDate} recipientEmail={recipientEmail} backUrl={backUrl} />
    );
  }
  if (c.isConfirmed || c.isAlreadyRegistered) {
    return (
      <ConfirmedTicketView event={c.event} ticket={c.ticket} weekday={cal.weekday} fullDate={cal.fullDate} recipientEmail={recipientEmail} backUrl={backUrl} />
    );
  }

  return (
    <div className="w-full py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto space-y-8 animate-fade-in">
      <div className="space-y-3">
        <Link to={backUrl} className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 hover:text-black transition-colors">
          <ArrowLeft className="w-4 h-4 text-black" />
          <span>Back to Event Details</span>
        </Link>
        <div className="space-y-1 pt-1">
          <h1 className="font-serif text-3xl sm:text-4xl font-extrabold text-black">Event Registration</h1>
          <p className="text-sm font-medium text-black">{c.event.title}</p>
          <p className="text-xs text-gray-700 flex items-center gap-2 pt-0.5">
            <span className="flex items-center gap-1">
              <img src="/calendar.webp" alt="Date" className="w-3.5 h-3.5 object-contain shrink-0" />
              <span>{cal.weekday ? `${cal.weekday}, ${cal.fullDate}` : c.event.date}</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#AA767C]" />
              <span>{c.event.time || `${c.event.startTime} - ${c.event.endTime}`}</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <img src="/location.webp" alt="Location" className="w-3.5 h-3.5 object-contain" />
              <span>{c.event.venueName || c.event.location}</span>
            </span>
          </p>
        </div>
      </div>

      <form onSubmit={c.handleSubmit} className="space-y-8">
        <CheckoutAttendeeSection
          isAuthenticated={c.isAuthenticated}
          user={c.user}
          locationPathname={c.locationPathname}
          organizerSwitchPassword={c.organizerSwitchPassword}
          setOrganizerSwitchPassword={c.setOrganizerSwitchPassword}
          isSwitchingRole={c.isSwitchingRole}
          switchError={c.switchError}
          onOrganizerSwitchToAttendee={c.handleOrganizerSwitchToAttendee}
          guestName={c.guestName}
          setGuestName={c.setGuestName}
          guestEmail={c.guestEmail}
          setGuestEmail={c.setGuestEmail}
          guestPassword={c.guestPassword}
          setGuestPassword={c.setGuestPassword}
        />

        <CheckoutQuestionsSection
          effectiveQuestions={c.effectiveQuestions}
          answers={c.answers}
          onAnswerChange={c.handleAnswerChange}
        />

        <CheckoutPaymentSection
          event={c.event}
          selectedDestinationIndex={c.selectedDestinationIndex}
          setSelectedDestinationIndex={c.setSelectedDestinationIndex}
          copiedIndex={c.copiedIndex}
          onCopyAccount={c.handleCopyAccount}
          paymentOption={c.paymentOption}
          setPaymentOption={c.setPaymentOption}
          paymentReference={c.paymentReference}
          setPaymentReference={c.setPaymentReference}
          screenshotFile={c.screenshotFile}
          screenshotPreview={c.screenshotPreview}
          isUploadingScreenshot={c.isUploadingScreenshot}
          onScreenshotSelect={c.handleScreenshotSelect}
          onClearScreenshot={c.clearScreenshot}
        />

        {c.verificationStatusText && (
          <div className="p-4 bg-[#63474D]/10 border border-[#63474D]/30 rounded-2xl flex items-center gap-3 animate-pulse">
            <RefreshCw className="w-5 h-5 text-[#63474D] animate-spin shrink-0" />
            <div>
              <p className="text-xs font-bold text-[#63474D]">{c.verificationStatusText}</p>
              <p className="text-[11px] text-gray-600 mt-0.5">
                Connecting with bank infrastructure. Please do not close or navigate away from this page.
              </p>
            </div>
          </div>
        )}

        {c.errorMsg && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-800 flex items-center gap-2.5 shadow-2xs animate-fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span className="font-semibold leading-relaxed">{c.errorMsg}</span>
          </div>
        )}

        <div className="pt-4 border-t border-gray-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <Button type="submit" variant="primary" size="lg" isLoading={c.isSubmitting} disabled={c.isSubmitting} className="px-8 py-3 text-xs font-bold rounded-xl shadow-md cursor-pointer min-w-[200px]">
            {c.isSubmitting
              ? 'Verifying with Bank Network...'
              : c.event.requiresApproval
              ? 'Submit Application for Approval'
              : c.event.isPaid && (c.event.ticketPrice || 0) > 0
              ? `Verify & Complete Registration (${c.event.ticketPrice} ETB)`
              : 'Submit Free Registration'}
          </Button>

          {c.event.requiresApproval && (
            <p className="text-[11px] text-gray-600 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span>Organizer will review your responses before issuing your ticket pass.</span>
            </p>
          )}
        </div>
      </form>
    </div>
  );
};

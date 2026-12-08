import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Loader2,
  MessageSquare,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useOrganizerResponse } from '../../components/organizer/response/useOrganizerResponse';
import { OrganizerResponseDetailsFields } from '../../components/organizer/response/OrganizerResponseDetailsFields';

export const OrganizerResponsePage: React.FC = () => {
  const r = useOrganizerResponse();

  if (r.isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4">
        <Loader2 className="w-8 h-8 animate-spin text-[#63474D] mb-3" />
        <p className="text-xs text-[#756366] font-medium">Loading your application details...</p>
      </div>
    );
  }

  if (r.fetchError) {
    return (
      <div className="w-full max-w-lg mx-auto py-12 px-4">
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8DDD7] shadow-sm text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-xl font-bold text-[#2D1F23]">Link Expired or Invalid</h2>
          <p className="text-xs text-[#756366] leading-relaxed max-w-sm mx-auto">{r.fetchError}</p>
          <div className="pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#63474D] text-white rounded-xl text-xs font-bold shadow-xs hover:bg-[#4E373C] transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Home</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (r.isSubmitted) {
    return (
      <div className="w-full max-w-lg mx-auto py-12 px-4">
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8DDD7] shadow-sm text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-[#2D1F23]">Response Submitted Successfully!</h2>
          <p className="text-xs text-[#756366] leading-relaxed max-w-md mx-auto">
            Thank you! Your response and updated application have been forwarded directly to the Sheeba Administration. Your application is now back under active review.
          </p>
          <div className="pt-4 flex justify-center gap-3">
            <Button variant="primary" onClick={() => r.navigate('/')} className="px-6 py-2.5 text-xs font-bold rounded-xl">
              Back to Sheeba Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto py-6 px-4 space-y-5">
      <div className="text-center space-y-1">
        <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#2D1F23]">
          Organizer Application Review
        </h1>
        <p className="text-xs text-[#756366] max-w-md mx-auto">
          Please review the administration&apos;s request below, answer any questions, and update your application details.
        </p>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8DDD7] shadow-sm space-y-6">
        <div className="p-4 bg-amber-50 border border-amber-300 rounded-2xl space-y-1.5 shadow-xs">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-700 animate-pulse shrink-0" />
            <span className="font-bold text-xs uppercase tracking-wider text-amber-900">
              Question from Sheeba Administration:
            </span>
          </div>
          <p className="text-xs font-semibold text-amber-950 leading-relaxed pl-6 whitespace-pre-wrap">
            {r.adminQuestion}
          </p>
        </div>

        {r.submitError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{r.submitError}</span>
          </div>
        )}

        <form onSubmit={r.handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label htmlFor="applicant-answer" className="block text-xs font-bold text-[#2D1F23] flex items-center gap-1.5 cursor-pointer">
              <MessageSquare className="w-3.5 h-3.5 text-[#63474D]" />
              Your Answer / Comment to Administration <span className="text-red-500">*</span>
            </label>
            <textarea
              id="applicant-answer"
              rows={3}
              required
              placeholder="Type your response, clarification, or comment here (e.g. Our official website is currently being built, here is our LinkedIn/GitHub profile...)"
              value={r.answer}
              onChange={(e) => r.setAnswer(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs sm:text-sm text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] focus:bg-white transition-all resize-none"
            />
          </div>

          <OrganizerResponseDetailsFields
            applicantType={r.applicantType}
            setApplicantType={r.setApplicantType}
            personalIntro={r.personalIntro}
            setPersonalIntro={r.setPersonalIntro}
            orgName={r.orgName}
            setOrgName={r.setOrgName}
            orgType={r.orgType}
            setOrgType={r.setOrgType}
            applicantPosition={r.applicantPosition}
            setApplicantPosition={r.setApplicantPosition}
            orgDescription={r.orgDescription}
            setOrgDescription={r.setOrgDescription}
            orgWebsite={r.orgWebsite}
            setOrgWebsite={r.setOrgWebsite}
            orgLogo={r.orgLogo}
            setOrgLogo={r.setOrgLogo}
            isUploadingLogo={r.isUploadingLogo}
            logoUploadError={r.logoUploadError}
            onLogoUpload={r.handleLogoUpload}
            phone={r.phone}
            setPhone={r.setPhone}
          />

          <div className="pt-3">
            <Button
              type="submit"
              fullWidth
              variant="primary"
              isLoading={r.isSubmitting || r.isUploadingLogo}
              className="py-3 text-xs sm:text-sm font-bold rounded-xl shadow-xs hover:shadow-sm transition-all"
            >
              Submit Response &amp; Update Application
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

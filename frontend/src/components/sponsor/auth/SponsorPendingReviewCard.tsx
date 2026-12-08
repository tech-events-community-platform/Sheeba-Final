import React from 'react';
import { CheckCircle2, Clock } from 'lucide-react';
import { Button } from '../../ui/Button';

interface SponsorPendingReviewCardProps {
  onReturnToLogin: () => void;
}

export const SponsorPendingReviewCard: React.FC<SponsorPendingReviewCardProps> = ({ onReturnToLogin }) => (
  <div className="p-6 bg-[#FAF7F5] border border-[#FFA686]/40 rounded-2xl text-center space-y-4 animate-fade-in">
    <div className="w-12 h-12 rounded-full bg-[#63474D]/10 text-[#63474D] flex items-center justify-center mx-auto">
      <Clock className="w-6 h-6 animate-pulse text-[#63474D]" />
    </div>
    <div className="space-y-1.5">
      <h3 className="font-serif font-bold text-lg text-[#2D1F23]">Application Under Review</h3>
      <p className="text-xs text-[#756366] leading-relaxed">
        Your application will be reviewed shortly. Wait a few moments until Sheeba Administration approves you...
      </p>
    </div>
    <div className="p-3.5 bg-white rounded-xl border border-[#E8DDD7] text-left text-xs space-y-1.5 text-gray-600">
      <div className="flex items-center gap-2 text-emerald-700 font-semibold">
        <CheckCircle2 className="w-4 h-4" />
        <span>Credentials &amp; Matching Preferences Submitted</span>
      </div>
      <p className="text-[11px] text-gray-500">
        You will receive an email notification when your corporate account is approved.
      </p>
    </div>
    <Button type="button" variant="outline" size="sm" fullWidth onClick={onReturnToLogin}>
      Return to Sponsor Sign In
    </Button>
  </div>
);

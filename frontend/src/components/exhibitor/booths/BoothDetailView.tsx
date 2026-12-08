import React from 'react';
import {
  ArrowLeft, Calendar, Check, CheckCircle2, Clock, CreditCard, MapPin, Plus, Users, X, XCircle,
} from 'lucide-react';
import { Button } from '../../ui/Button';
import type { IExhibitorBooth, IExhibitorBoothVisitor } from '../../../types/exhibitor';
import { isEventUpcoming } from './boothCsvHelper';
import { BoothApplicationDetailsSection } from './BoothApplicationDetailsSection';
import { BoothTurnoutSection } from './BoothTurnoutSection';

interface BoothDetailViewProps {
  booth: IExhibitorBooth;
  filterTab: 'dealt' | 'awaiting' | 'rejected';
  isExpanded: boolean;
  inlineVisitors: IExhibitorBoothVisitor[] | undefined;
  isLoadingVisitors: boolean;
  deletingVisitorId: string | null;
  onBack: () => void;
  onToggleExpand: () => void;
  onExportCSV: (booth: IExhibitorBooth) => void;
  onDeleteVisitor: (boothId: string, visitorId: string) => void;
  onPayClick: (booth: IExhibitorBooth) => void;
  onViewVisitorsClick: (booth: IExhibitorBooth) => void;
  onLogVisitorClick: (booth: IExhibitorBooth) => void;
}

export const BoothDetailView: React.FC<BoothDetailViewProps> = ({
  booth, filterTab, isExpanded, inlineVisitors, isLoadingVisitors, deletingVisitorId,
  onBack, onToggleExpand, onExportCSV, onDeleteVisitor, onPayClick, onViewVisitorsClick, onLogVisitorClick,
}) => (
  <div className="space-y-4 animate-fade-in">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-[#E8DDD7] rounded-3xl p-4 sm:p-5 shadow-2xs">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold text-[#63474D] bg-[#FAF7F5] hover:bg-[#F3ECE8] border border-[#E8DDD7] shadow-2xs transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /><span>Back to My Booths &amp; Applications</span>
        </button>
        <div className="hidden sm:block w-px h-5 bg-gray-200" />
        <div className="hidden sm:flex items-center gap-2 text-xs text-gray-500 font-medium">
          <span className="text-[#63474D] font-bold">
            {filterTab === 'dealt' ? 'Dealt Events' : filterTab === 'awaiting' ? 'Awaiting Organizer Approval' : 'Rejected Events'}
          </span>
          <span>/</span>
          <span className="font-semibold text-[#2D1F23] truncate max-w-xs">{booth.eventTitle || 'Exhibition Space'}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 self-start sm:self-auto">
        <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${isEventUpcoming(booth.eventDate) ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-gray-100 text-gray-700 border border-gray-200'}`}>
          {isEventUpcoming(booth.eventDate) ? 'Upcoming Event' : 'Past Event'}
        </span>
      </div>
    </div>

    <div className="bg-white border border-[#E8DDD7] rounded-3xl p-5 sm:p-6 shadow-2xs space-y-4 hover:shadow-md transition-all">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="font-serif font-bold text-lg text-[#2D1F23]">{booth.eventTitle || 'Event Exhibition Space'}</h3>
            {booth.status === 'confirmed' || booth.status === 'accepted_awaiting_payment' ? (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1"><Check className="w-3 h-3 text-emerald-600" /> Dealt</span>
            ) : booth.status === 'pending' ? (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1"><Clock className="w-3 h-3 text-amber-600" /> Awaiting Organizer Approval</span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800 flex items-center gap-1"><X className="w-3 h-3 text-red-600" /> {booth.status === 'rejected' ? 'Rejected' : 'Cancelled'}</span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
            <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{booth.eventDate ? new Date(booth.eventDate).toLocaleDateString() : 'Date TBD'}</span>
            <span>•</span>
            <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{booth.eventLocation || booth.venueName || 'Venue TBD'}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-[#FAF7F5] px-4 py-2 rounded-2xl border border-gray-100 self-start sm:self-auto">
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 block">Booth</span>
            <strong className="text-xs text-[#2D1F23] font-mono">{booth.boothNumber || 'Pending'}</strong>
          </div>
          <div className="w-px h-6 bg-gray-200" />
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 block">Space</span>
            <strong className="text-xs text-[#2D1F23]">{booth.spaceSqm} m²</strong>
          </div>
          {booth.isPaid !== false && booth.pricingMode !== 'free' && (
            <>
              <div className="w-px h-6 bg-gray-200" />
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400 block">Total</span>
                <strong className="text-xs text-emerald-700 font-bold">{(booth.totalFinalAmount || 0).toLocaleString()} ETB</strong>
              </div>
            </>
          )}
        </div>
      </div>

      {(booth.status === 'confirmed' || booth.status === 'accepted_awaiting_payment') && (
        <div className="p-3.5 bg-emerald-50/90 border border-emerald-200 rounded-2xl space-y-1 text-xs text-emerald-950">
          <div className="flex items-center gap-1.5 font-bold text-emerald-900 text-sm"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /><span>Dealt with Organizer</span></div>
          <p className="text-[11px] text-emerald-800 leading-relaxed">
            The organizer has approved and confirmed the deal for your exhibition space ({booth.spaceSqm} m²). {booth.boothNumber ? `Booth #${booth.boothNumber}` : ''}
          </p>
        </div>
      )}

      {booth.status === 'pending' && (
        <div className="p-3.5 bg-amber-50/90 border border-amber-200 rounded-2xl space-y-1 text-xs text-amber-950">
          <div className="flex items-center gap-1.5 font-bold text-amber-900"><Clock className="w-4 h-4 text-amber-600 shrink-0" /><span>Awaiting Organizer Approval</span></div>
          <p className="text-[11px] text-amber-800 leading-relaxed">Your exhibition request has been submitted and is currently awaiting approval from the organizer.</p>
        </div>
      )}

      {(booth.status === 'rejected' || booth.status === 'cancelled') && (
        <div className="p-3.5 bg-red-50/90 border border-red-200 rounded-2xl space-y-1 text-xs text-red-950">
          <div className="flex items-center gap-1.5 font-bold text-red-900"><XCircle className="w-4 h-4 text-red-600 shrink-0" /><span>Request Declined</span></div>
          <p className="text-[11px] text-red-800 leading-relaxed">{booth.rejectionReason ? `Reason: "${booth.rejectionReason}"` : 'The organizer has declined this exhibition request.'}</p>
        </div>
      )}

      <div className="space-y-2 text-xs">
        {booth.showcaseDescription && <p className="text-gray-600"><strong className="text-[#2D1F23]">Showcase:</strong> {booth.showcaseDescription}</p>}
        {booth.specialRequirements && <p className="text-gray-600"><strong className="text-[#2D1F23]">Special Requirements:</strong> {booth.specialRequirements}</p>}
      </div>

      <BoothApplicationDetailsSection booth={booth} isExpanded={isExpanded} onToggle={onToggleExpand} />

      <BoothTurnoutSection
        booth={booth}
        inlineVisitors={inlineVisitors}
        isLoading={isLoadingVisitors}
        deletingVisitorId={deletingVisitorId}
        onExportCSV={onExportCSV}
        onDeleteVisitor={onDeleteVisitor}
      />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2 border-t border-gray-100">
        <span className="text-[11px] text-gray-400">
          Applied on {new Date(booth.createdAt).toLocaleDateString()}
          {booth.isPaid !== false && booth.pricingMode !== 'free' && booth.paidAt && ` • Paid on ${new Date(booth.paidAt).toLocaleDateString()}`}
        </span>
        <div className="flex items-center gap-2 shrink-0">
          {booth.status === 'accepted_awaiting_payment' && booth.isPaid !== false && booth.pricingMode !== 'free' && (
            <Button
              variant={booth.latestReceipt?.status === 'PENDING' ? 'outline' : 'primary'}
              size="sm"
              icon={<CreditCard className="w-3.5 h-3.5" />}
              onClick={() => onPayClick(booth)}
              className={booth.latestReceipt?.status === 'PENDING' ? '' : 'font-bold bg-indigo-600 hover:bg-indigo-700 text-white'}
            >
              {booth.latestReceipt?.status === 'PENDING'
                ? 'Receipt Pending (View Status)'
                : booth.latestReceipt?.status === 'FAILED'
                ? `Resubmit Receipt (${(booth.totalFinalAmount || 0).toLocaleString()} ETB)`
                : `Continue to Payment (${(booth.totalFinalAmount || 0).toLocaleString()} ETB)`}
            </Button>
          )}
          {booth.status === 'confirmed' && (
            <>
              <Button variant="outline" size="sm" icon={<Users className="w-3.5 h-3.5" />} onClick={() => onViewVisitorsClick(booth)}>
                View Visitors ({booth.turnout?.totalVisitorsLogged || 0})
              </Button>
              <Button variant="primary" size="sm" icon={<Plus className="w-3.5 h-3.5" />} onClick={() => onLogVisitorClick(booth)}>
                Log Booth Visitor
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  </div>
);

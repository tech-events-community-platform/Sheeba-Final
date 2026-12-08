import React from 'react';
import {
  ArrowRight, Calendar, Check, CheckCircle2, Clock, CreditCard, Info, MapPin, Store, X, XCircle,
} from 'lucide-react';
import { Button } from '../../ui/Button';
import type { IExhibitorBooth } from '../../../types/exhibitor';

interface ExhibitorCallCardProps {
  call: any;
  userBooth: IExhibitorBooth | null | undefined;
  onNavigateBooths: () => void;
  onApply: (call: any) => void;
}

export const ExhibitorCallCard: React.FC<ExhibitorCallCardProps> = ({
  call: c,
  userBooth,
  onNavigateBooths,
  onApply,
}) => {
  const isFixed = c.pricingMode === 'fixed';
  const hasDeadline = Boolean(c.applicationDeadline);
  const remainingSlots = Math.max(0, (c.maxExhibitors || 10) - (c.confirmedVendorsCount || 0));

  return (
    <div className="bg-white border border-[#E8DDD7] rounded-3xl overflow-hidden shadow-xs flex flex-col hover:shadow-md transition-all group">
      <div className="h-44 bg-[#FAF7F5] relative overflow-hidden border-b border-gray-100 flex items-center justify-center">
        {c.bannerUrl ? (
          <img src={c.bannerUrl} alt={c.eventTitle} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <Store className="w-12 h-12 text-gray-300" />
        )}

        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {userBooth ? (
            userBooth.status === 'confirmed' ? (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-600 text-white shadow-xs flex items-center gap-1">
                <Check className="w-3 h-3" /> Confirmed
              </span>
            ) : userBooth.status === 'accepted_awaiting_payment' ? (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-600 text-white shadow-xs flex items-center gap-1">
                <CreditCard className="w-3 h-3" /> Payment Required
              </span>
            ) : userBooth.status === 'pending' ? (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-600 text-white shadow-xs flex items-center gap-1">
                <Clock className="w-3 h-3" /> Under Review
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-600 text-white shadow-xs">
                Declined
              </span>
            )
          ) : (
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-600 text-white shadow-xs">Call Open</span>
          )}
        </div>

        <div className="absolute bottom-3 left-3">
          <span
            className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase shadow-xs ${
              c.isPaid === false || c.pricingMode === 'free'
                ? 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                : isFixed
                ? 'bg-purple-100 text-purple-800 border border-purple-200'
                : 'bg-amber-100 text-amber-900 border border-amber-200'
            }`}
          >
            {c.isPaid === false || c.pricingMode === 'free' ? 'Complimentary Space' : isFixed ? 'Fixed Fee' : 'Per m² Pricing'}
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-[10px] text-gray-500 uppercase tracking-wider font-bold">
            <span className="text-[#63474D] truncate max-w-[180px]">{c.eventCategory || 'Tech Event'}</span>
            <span className="truncate max-w-[120px]">{c.organizerOrganization}</span>
          </div>

          <h3 className="font-serif font-bold text-lg text-[#2D1F23] line-clamp-1 group-hover:text-[#63474D] transition-colors">
            {c.eventTitle}
          </h3>

          <div className="space-y-1.5 text-xs text-gray-600 pt-0.5">
            <p className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              <span>{new Date(c.eventDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </p>
            <p className="flex items-center gap-1.5 truncate">
              <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              <span className="truncate">{c.venueName ? `${c.venueName}, ` : ''}{c.eventLocation}</span>
            </p>
          </div>

          {(c.spaceDescription || c.eventDescription) && (
            <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed pt-1">{c.spaceDescription || c.eventDescription}</p>
          )}

          <div className="p-3.5 bg-[#FAF7F5] rounded-2xl border border-[#E8DDD7] space-y-2 mt-2">
            {c.isPaid === false || c.pricingMode === 'free' ? (
              <>
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-gray-500 font-medium">Exhibition Fee:</span>
                  <strong className="text-emerald-700 font-serif text-base">Free / Complimentary</strong>
                </div>
                <div className="text-[10px] text-gray-500 flex items-center justify-between">
                  <span>Available Floor Space:</span><strong className="text-[#2D1F23]">{c.spaceRemaining} m² remaining</strong>
                </div>
              </>
            ) : isFixed ? (
              <>
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-gray-500 font-medium">Fixed Exhibitor Fee:</span>
                  <strong className="text-emerald-700 font-serif text-base">{(c.finalFixedFee || 0).toLocaleString()} ETB</strong>
                </div>
                <div className="text-[10px] text-gray-400 flex items-center justify-between">
                  <span>Flat rate per booth</span><span>{remainingSlots} of {c.maxExhibitors || 10} slots left</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-gray-500 font-medium">Rate per m²:</span>
                  <strong className="text-emerald-700 font-serif text-base">{(c.finalPricePerSqm || 0).toLocaleString()} ETB</strong>
                </div>
                <div className="text-[10px] text-gray-500 flex items-center justify-between">
                  <span>Available Floor Space:</span><strong className="text-[#2D1F23]">{c.spaceRemaining} m² remaining</strong>
                </div>
              </>
            )}

            {hasDeadline && (
              <div className="pt-2 border-t border-gray-200/60 flex items-center gap-1 text-[11px] text-amber-800 font-medium">
                <Clock className="w-3 h-3 text-amber-700 shrink-0" />
                <span>Deadline: {new Date(c.applicationDeadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </div>
            )}
          </div>

          {c.specifications && (
            <div className="text-[11px] text-gray-500 bg-gray-50 p-2 rounded-xl border border-gray-100 flex items-start gap-1.5">
              <Info className="w-3 h-3 text-gray-400 shrink-0 mt-0.5" />
              <span className="line-clamp-2"><strong>Specs:</strong> {c.specifications}</span>
            </div>
          )}

          {userBooth && (
            <div className="pt-2">
              {userBooth.status === 'accepted_awaiting_payment' ? (
                <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-2xl space-y-1.5 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-indigo-900">
                    <CreditCard className="w-4 h-4 text-indigo-600 shrink-0" /><span>Application approved — payment required</span>
                  </div>
                  <p className="text-[11px] text-indigo-800 leading-relaxed">
                    Your booth space ({userBooth.spaceSqm} m²) has been approved. Total amount due:{' '}
                    <strong>{(userBooth.totalFinalAmount || 0).toLocaleString()} ETB</strong>. Please submit payment and your receipt to confirm your booth.
                  </p>
                </div>
              ) : userBooth.status === 'pending' ? (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl space-y-1 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-amber-900"><Clock className="w-4 h-4 text-amber-600 shrink-0" /><span>Application Under Organizer Review</span></div>
                  <p className="text-[11px] text-amber-800 leading-relaxed">You have applied for {userBooth.spaceSqm} m². The organizer must review your application. Your booth is not confirmed and no payment is due now.</p>
                </div>
              ) : userBooth.status === 'confirmed' ? (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-1 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-900"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /><span>Booth confirmed</span></div>
                  <p className="text-[11px] text-emerald-800 leading-relaxed">Your booth is confirmed and active. Booth #{userBooth.boothNumber || 'Assigned'} • {userBooth.spaceSqm} m².</p>
                </div>
              ) : (
                <div className="p-3 bg-red-50 border border-red-200 rounded-2xl space-y-1 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-red-900"><XCircle className="w-4 h-4 text-red-600 shrink-0" /><span>Application Declined</span></div>
                  <p className="text-[11px] text-red-800 leading-relaxed">{userBooth.rejectionReason ? `Reason: ${userBooth.rejectionReason}` : 'Your application for this event was not approved by the organizer.'}</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
          <span className="text-[10px] text-gray-400 font-medium truncate" title="Total confirmed exhibitors across this event">{c.confirmedVendorsCount || 0} total event exhibitor(s)</span>
          {userBooth ? (
            userBooth.status === 'confirmed' || userBooth.status === 'accepted_awaiting_payment' ? (
              <Button variant="outline" size="sm" onClick={onNavigateBooths} icon={<Check className="w-3.5 h-3.5 text-emerald-600" />} className="shrink-0 text-emerald-800 border-emerald-300 hover:bg-emerald-50 font-bold">
                Dealt
              </Button>
            ) : userBooth.status === 'pending' ? (
              <Button variant="outline" size="sm" onClick={onNavigateBooths} icon={<Clock className="w-3.5 h-3.5 text-amber-600" />} className="shrink-0 text-amber-800 border-amber-300 hover:bg-amber-50 font-semibold">
                Requested (Awaiting Approval)
              </Button>
            ) : (
              <Button variant="outline" size="sm" onClick={onNavigateBooths} icon={<X className="w-3.5 h-3.5 text-red-600" />} className="shrink-0 text-red-700 border-red-300 hover:bg-red-50">
                Rejected
              </Button>
            )
          ) : (
            <Button variant="primary" size="sm" onClick={() => onApply(c)} icon={<ArrowRight className="w-3.5 h-3.5" />} className="shrink-0">
              Request to Exhibit
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

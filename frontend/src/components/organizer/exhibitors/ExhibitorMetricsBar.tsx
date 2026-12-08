import React from 'react';
import type { ExhibitorPricingMode, IEventVendor } from '../../../types/exhibitor';

interface ExhibitorMetricsBarProps {
  totalSpaceSqm: number;
  allocatedSpace: number;
  remainingSpace: number;
  spaceUtilPercent: number;
  vendors: IEventVendor[];
  maxExhibitors: number;
  isPaid: boolean;
  pricingMode: ExhibitorPricingMode;
  pricePerSqm: number;
  fixedFee: number;
  sheebaCutPercent: number;
}

export const ExhibitorMetricsBar: React.FC<ExhibitorMetricsBarProps> = ({
  totalSpaceSqm,
  allocatedSpace,
  remainingSpace,
  spaceUtilPercent,
  vendors,
  maxExhibitors,
  isPaid,
  pricingMode,
  pricePerSqm,
  fixedFee,
  sheebaCutPercent,
}) => {
  const finalPricePerSqm = pricePerSqm + pricePerSqm * (sheebaCutPercent / 100);
  const finalFixedFee = fixedFee + fixedFee * (sheebaCutPercent / 100);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
      <div className="bg-white border border-[#E8DDD7] rounded-2xl p-4 shadow-2xs space-y-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Total Booth Space</span>
        <div className="flex items-baseline gap-1.5">
          <span className="font-serif font-bold text-2xl text-[#2D1F23]">{totalSpaceSqm}</span>
          <span className="text-xs text-gray-500 font-semibold">m²</span>
        </div>
        <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden mt-2">
          <div className="bg-[#63474D] h-full transition-all" style={{ width: `${spaceUtilPercent}%` }} />
        </div>
        <div className="flex justify-between text-[10px] text-gray-400 font-medium pt-1">
          <span>{allocatedSpace} m² taken</span>
          <span>{remainingSpace} m² free</span>
        </div>
      </div>

      <div className="bg-white border border-[#E8DDD7] rounded-2xl p-4 shadow-2xs space-y-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Confirmed Vendors</span>
        <div className="flex items-baseline gap-1.5">
          <span className="font-serif font-bold text-2xl text-emerald-700">
            {vendors.filter((v) => v.status === 'confirmed').length}
          </span>
          <span className="text-xs text-gray-400 font-medium">/ {maxExhibitors} max</span>
        </div>
        <p className="text-[10px] text-gray-400 pt-1">Shown publicly on event page</p>
      </div>

      <div className="bg-white border border-[#E8DDD7] rounded-2xl p-4 shadow-2xs space-y-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Pending Review</span>
        <div className="flex items-baseline gap-1.5">
          <span className="font-serif font-bold text-2xl text-amber-700">
            {vendors.filter((v) => v.status === 'pending').length}
          </span>
          <span className="text-xs text-gray-400 font-medium">applications</span>
        </div>
        <p className="text-[10px] text-gray-400 pt-1">Awaiting organizer approval</p>
      </div>

      <div className="bg-white border border-[#E8DDD7] rounded-2xl p-4 shadow-2xs space-y-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
          {!isPaid ? 'Exhibition Fee' : pricingMode === 'fixed' ? 'Organizer Fixed Fee' : 'Base Price per m²'}
        </span>
        <div className="flex items-baseline gap-1.5">
          {!isPaid ? (
            <span className="font-serif font-bold text-xl text-emerald-700">Free / Complimentary</span>
          ) : (
            <>
              <span className="font-serif font-bold text-2xl text-[#2D1F23]">
                {pricingMode === 'fixed' ? fixedFee.toLocaleString() : pricePerSqm.toLocaleString()}
              </span>
              <span className="text-xs text-gray-500 font-semibold">ETB</span>
            </>
          )}
        </div>
        <p className="text-[10px] text-gray-400 pt-1">
          {!isPaid
            ? 'No booth fees charged to exhibitors'
            : pricingMode === 'fixed'
            ? `Exhibitors pay ${Math.round(finalFixedFee).toLocaleString()} ETB (+30% cut)`
            : `Exhibitors pay ${Math.round(finalPricePerSqm).toLocaleString()} ETB (+30% cut)`}
        </p>
      </div>
    </div>
  );
};

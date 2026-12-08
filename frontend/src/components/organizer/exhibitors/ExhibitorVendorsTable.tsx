import React from 'react';
import { Plus, Search, Store } from 'lucide-react';
import type { IEventVendor } from '../../../types/exhibitor';
import { Button } from '../../ui/Button';
import { ExhibitorVendorRow } from './ExhibitorVendorRow';

interface ExhibitorVendorsTableProps {
  vendors: IEventVendor[];
  filteredVendors: IEventVendor[];
  isPaid: boolean;
  vendorSearch: string;
  setVendorSearch: (v: string) => void;
  sourceFilter: string;
  setSourceFilter: (v: string) => void;
  statusFilter: string;
  setStatusFilter: (v: string) => void;
  acceptingVendorId: string | null;
  isSubmittingDecision: boolean;
  onOpenAddModal: () => void;
  onReviewVendor: (v: IEventVendor) => void;
  onOpenReceiptReview: (v: IEventVendor) => void;
  onDealVendor: (v: IEventVendor) => void;
  onRejectVendor: (v: IEventVendor) => void;
  onEditVendor: (v: IEventVendor) => void;
  onDeleteVendor: (v: IEventVendor) => void;
}

export const ExhibitorVendorsTable: React.FC<ExhibitorVendorsTableProps> = ({
  vendors, filteredVendors, isPaid, vendorSearch, setVendorSearch,
  sourceFilter, setSourceFilter, statusFilter, setStatusFilter,
  acceptingVendorId, isSubmittingDecision, onOpenAddModal, onReviewVendor,
  onOpenReceiptReview, onDealVendor, onRejectVendor, onEditVendor, onDeleteVendor,
}) => (
  <div className="space-y-4 pt-4 border-t border-gray-100">
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
      <h3 className="font-serif font-bold text-xl text-[#2D1F23]">Event Vendors ({vendors.length})</h3>
      <Button variant="primary" size="sm" onClick={onOpenAddModal} icon={<Plus className="w-4 h-4" />}>
        Add Vendor Manually
      </Button>
    </div>

    <div className="space-y-2.5 pt-2">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search vendors"
            value={vendorSearch}
            onChange={(e) => setVendorSearch(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all', label: 'All Sources' },
            { id: 'applied', label: 'Applied on Sheeba' },
            { id: 'manual', label: 'Manual' },
            { id: 'sponsorship', label: 'Via Sponsorship' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSourceFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                sourceFilter === tab.id ? 'bg-[#63474D] text-white shadow-2xs' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {[
          { id: 'all', label: `All (${vendors.length})` },
          { id: 'interested', label: `Interested Exhibitors (${vendors.filter((v) => v.status === 'pending').length})`, highlight: vendors.some((v) => v.status === 'pending') },
          { id: 'dealt', label: `Dealt Exhibitors (${vendors.filter((v) => v.status === 'confirmed' || v.status === 'accepted_awaiting_payment').length})` },
          { id: 'rejected', label: `Rejected Exhibitors (${vendors.filter((v) => v.status === 'rejected' || v.status === 'cancelled').length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            className={`px-3 py-1 rounded-xl text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              statusFilter === tab.id ? 'bg-[#2D1F23] text-white shadow-2xs'
              : tab.highlight ? 'bg-amber-50 text-amber-900 border border-amber-300 font-bold hover:bg-amber-100'
              : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {tab.highlight && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
    </div>

    {filteredVendors.length === 0 ? (
      <div className="bg-white border border-dashed border-gray-200 rounded-3xl p-10 text-center space-y-3">
        <div className="w-12 h-12 bg-[#FAF7F5] rounded-2xl flex items-center justify-center mx-auto text-gray-400">
          <Store className="w-6 h-6" />
        </div>
        <h4 className="font-serif font-bold text-sm text-[#2D1F23]">No vendors found</h4>
        <p className="text-xs text-gray-400 max-w-sm mx-auto">
          {vendors.length === 0
            ? 'No vendors have registered or applied yet. You can click "+ Add Vendor Manually" to list an exhibitor right away.'
            : 'No vendors match your current search and filter criteria.'}
        </p>
        {vendors.length === 0 && (
          <Button variant="outline" size="sm" onClick={onOpenAddModal} icon={<Plus className="w-3.5 h-3.5" />}>Add First Vendor</Button>
        )}
      </div>
    ) : (
      <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 bg-[#FAF7F5] text-gray-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4 w-14">Logo</th>
                <th className="py-3 px-4">Business &amp; Contact</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Space (m²)</th>
                <th className="py-3 px-4">{isPaid ? 'Price & Payment' : 'Exhibition Type'}</th>
                <th className="py-3 px-4">Special Reqs</th>
                <th className="py-3 px-4">Booth #</th>
                <th className="py-3 px-4">Source</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredVendors.map((vendor) => (
                <ExhibitorVendorRow
                  key={vendor.id}
                  vendor={vendor}
                  isPaid={isPaid}
                  acceptingVendorId={acceptingVendorId}
                  isSubmittingDecision={isSubmittingDecision}
                  onReview={onReviewVendor}
                  onOpenReceipt={onOpenReceiptReview}
                  onDeal={onDealVendor}
                  onReject={onRejectVendor}
                  onEdit={onEditVendor}
                  onDelete={onDeleteVendor}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )}
  </div>
);

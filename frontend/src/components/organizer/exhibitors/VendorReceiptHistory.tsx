import React from 'react';
import { ExternalLink } from 'lucide-react';
import type { IBoothReceipt, IEventVendor } from '../../../types/exhibitor';

interface VendorReceiptHistoryProps {
  receipts: IBoothReceipt[];
  vendor: IEventVendor;
}

export const VendorReceiptHistory: React.FC<VendorReceiptHistoryProps> = ({ receipts, vendor }) => {
  if (receipts.length <= 1) return null;

  return (
    <div className="space-y-2 pt-2">
      <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Receipt Submission History ({receipts.length} Total)</span>
      {receipts.slice(1).map((r, idx) => (
        <div key={r.id || idx} className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-gray-800">{r.transactionReference}</span>
              <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold capitalize ${r.status === 'SETTLED' ? 'bg-emerald-100 text-emerald-800' : r.status === 'FAILED' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}`}>
                {r.status === 'SETTLED' ? 'Verified' : r.status === 'FAILED' ? 'Rejected' : 'Pending'}
              </span>
            </div>
            <p className="text-[11px] text-gray-500">{new Date(r.createdAt).toLocaleDateString()} • {Number(r.amount ?? vendor.totalFinalAmount ?? 0).toLocaleString()} ETB</p>
          </div>
          <a href={r.screenshotUrl || r.receiptUrl} target="_blank" rel="noreferrer" className="text-xs text-[#63474D] hover:underline font-semibold flex items-center gap-1 shrink-0">
            <ExternalLink className="w-3 h-3" /><span>View</span>
          </a>
        </div>
      ))}
    </div>
  );
};

import React from 'react';
import { Trash2 } from 'lucide-react';
import type { IExhibitorBoothVisitor } from '../../../types/exhibitor';

interface BoothVisitorsTableProps {
  visitors: IExhibitorBoothVisitor[];
  deletingVisitorId: string | null;
  onDelete: (visitorId: string) => void;
}

export const BoothVisitorsTable: React.FC<BoothVisitorsTableProps> = ({
  visitors,
  deletingVisitorId,
  onDelete,
}) => (
  <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-2xs">
    <table className="w-full text-left text-xs border-collapse">
      <thead>
        <tr className="bg-[#FAF7F5] border-b border-gray-200 text-[#63474D] text-[11px] font-bold uppercase tracking-wider">
          <th className="py-2.5 px-3">Visitor Name</th>
          <th className="py-2.5 px-3">Contact Email</th>
          <th className="py-2.5 px-3">Contact Phone</th>
          <th className="py-2.5 px-3">Logged Date</th>
          <th className="py-2.5 px-3">Notes</th>
          <th className="py-2.5 px-3 text-right">Action</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {visitors.map((v) => (
          <tr key={v.id} className="hover:bg-[#FAF7F5]/50 transition-colors">
            <td className="py-2.5 px-3 font-semibold text-[#2D1F23]">{v.visitorName}</td>
            <td className="py-2.5 px-3 text-gray-600">
              {v.visitorEmail ? (
                <span className="inline-flex items-center gap-1"><span>📧</span> {v.visitorEmail}</span>
              ) : (
                <span className="text-gray-400">—</span>
              )}
            </td>
            <td className="py-2.5 px-3 text-gray-600">
              {v.visitorPhone ? (
                <span className="inline-flex items-center gap-1"><span>📞</span> {v.visitorPhone}</span>
              ) : (
                <span className="text-gray-400">—</span>
              )}
            </td>
            <td className="py-2.5 px-3 text-gray-500 whitespace-nowrap text-[11px]">
              {new Date(v.createdAt).toLocaleDateString()} {new Date(v.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </td>
            <td className="py-2.5 px-3 text-gray-700 max-w-xs break-words" title={v.notes || undefined}>
              {v.notes ? (
                <span className="bg-[#FAF7F5] px-2 py-1 rounded-md border border-gray-100 inline-block">{v.notes}</span>
              ) : (
                <span className="text-gray-400 italic">No notes</span>
              )}
            </td>
            <td className="py-2.5 px-3 text-right">
              <button
                type="button"
                onClick={() => onDelete(v.id)}
                disabled={deletingVisitorId === v.id}
                className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                title="Delete visitor"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

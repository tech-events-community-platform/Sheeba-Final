import React, { useMemo } from 'react';
import { Activity, CheckCircle2, Clock, Flame, ShieldCheck, Trash2, XCircle } from 'lucide-react';
import { getEntityTypeOptions, getRecycleBinHeaderCopy, type EntityTypeOption, type RecycleBinRole } from './recycleBinConfig';
import { useRecycleBin } from './useRecycleBin';
import { RecycleBinAuditTable } from './RecycleBinAuditTable';
import { RecycleBinItemsList } from './RecycleBinItemsList';
import { RecycleBinRestoreModal } from './RecycleBinRestoreModal';
import { RecycleBinDeleteAndPurgeModals } from './RecycleBinDeleteAndPurgeModals';

export interface RecycleBinViewProps {
  role: RecycleBinRole;
  title?: string;
  subtitle?: string;
  allowedEntityTypes?: EntityTypeOption[];
}

export const RecycleBinView: React.FC<RecycleBinViewProps> = ({ role, title, subtitle, allowedEntityTypes }) => {
  const rb = useRecycleBin(role);
  const entityTypeOptions = useMemo(() => getEntityTypeOptions(role, allowedEntityTypes), [role, allowedEntityTypes]);
  const { resolvedTitle, resolvedSubtitle } = getRecycleBinHeaderCopy(role, title, subtitle);

  return (
    <div className="space-y-6 max-w-7xl mx-auto w-full pb-16 font-sans">
      <div className="bg-gradient-to-r from-[#63474D] via-[#523A3F] to-[#432F33] text-white p-6 sm:p-8 rounded-2xl shadow-md border border-[#AA767C]/30 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-white/10 text-[#FFA686] backdrop-blur-xs"><Trash2 className="w-5 h-5" /></span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#FFA686]">30-Day Retention Guarantee</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-black tracking-tight text-white">{resolvedTitle}</h1>
            <p className="text-sm text-[#E8DDD7] leading-relaxed">{resolvedSubtitle}</p>
          </div>
          {role === 'ADMIN' && (
            <div className="flex items-center gap-2.5 shrink-0 self-start md:self-auto">
              <button
                type="button"
                onClick={() => rb.setAdminActiveTab(rb.adminActiveTab === 'items' ? 'audit' : 'items')}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border ${
                  rb.adminActiveTab === 'audit' ? 'bg-[#FFA686] text-[#2D1F23] border-[#FFA686]' : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                {rb.adminActiveTab === 'audit' ? 'View Deleted Records' : 'Audit Trail Logs'}
              </button>
              <button
                type="button"
                onClick={() => rb.setPurgeModalOpen(true)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-red-500/20 text-red-200 border border-red-400/40 hover:bg-red-500/30 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Flame className="w-3.5 h-3.5 text-red-400" />
                Purge Expired (&gt;30 Days)
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="bg-amber-50/90 border border-amber-200/80 rounded-xl p-4 flex items-start gap-3.5 shadow-xs">
        <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-amber-900 leading-relaxed">
          <span className="font-semibold text-amber-950">How Sheeba Recycle Bin Works: </span>
          Supported records remain recoverable for exactly <strong>30 days</strong> from deletion. Restoring an item reconstructs all relationships, configurations, and allocations without generating duplicates. Records tied to completed financial payments are permanently protected from erasure.
        </div>
      </div>

      {rb.statusMessage && (
        <div className={`p-4 rounded-xl text-sm flex items-center justify-between shadow-xs transition-all ${rb.statusMessage.type === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' : 'bg-rose-50 border border-rose-200 text-rose-800'}`}>
          <div className="flex items-center gap-2">
            {rb.statusMessage.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" /> : <XCircle className="w-5 h-5 text-rose-600 shrink-0" />}
            <span>{rb.statusMessage.text}</span>
          </div>
          <button type="button" onClick={() => rb.setStatusMessage(null)} className="text-xs font-semibold underline hover:opacity-80 cursor-pointer ml-4">Dismiss</button>
        </div>
      )}

      {rb.stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: 'Total In Bin', val: rb.stats.totalItems, sub: 'items', cls: 'text-[#2D1F23]' },
            { label: 'Expiring Soon (≤ 7 Days)', val: rb.stats.expiringSoonCount, sub: 'records', cls: rb.stats.expiringSoonCount > 0 ? 'text-amber-600' : 'text-gray-700' },
            { label: 'Retention Window', val: 30, sub: 'calendar days', cls: 'text-[#63474D]' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl p-4 border border-[#E8DDD7] shadow-xs">
              <span className="text-xs font-medium text-gray-500 block">{stat.label}</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className={`text-2xl font-bold font-serif ${stat.cls}`}>{stat.val}</span>
                <span className="text-xs text-gray-500">{stat.sub}</span>
              </div>
            </div>
          ))}
          <div className="bg-white rounded-xl p-4 border border-[#E8DDD7] shadow-xs">
            <span className="text-xs font-medium text-gray-500 block">Financial Safeguard</span>
            <div className="flex items-center gap-1.5 mt-1.5 text-xs font-semibold text-emerald-700">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Settled Records Protected</span>
            </div>
          </div>
        </div>
      )}

      {role === 'ADMIN' && rb.adminActiveTab === 'audit' ? (
        <RecycleBinAuditTable auditLogs={rb.auditLogs} auditLoading={rb.auditLoading} onRefresh={rb.fetchAuditLogs} />
      ) : (
        <RecycleBinItemsList
          role={role}
          entityTypeOptions={entityTypeOptions}
          stats={rb.stats}
          loading={rb.loading}
          sortedItems={rb.sortedItems}
          selectedType={rb.selectedType}
          setSelectedType={rb.setSelectedType}
          searchQuery={rb.searchQuery}
          setSearchQuery={rb.setSearchQuery}
          sortBy={rb.sortBy}
          setSortBy={rb.setSortBy}
          onSelectRestore={rb.setRestoreItemModal}
          onSelectPermanentDelete={rb.setPermanentDeleteItemModal}
        />
      )}

      <RecycleBinRestoreModal item={rb.restoreItemModal} entityTypeOptions={entityTypeOptions} actionLoading={rb.actionLoading} onClose={() => rb.setRestoreItemModal(null)} onConfirm={rb.handleConfirmRestore} />
      <RecycleBinDeleteAndPurgeModals
        role={role}
        entityTypeOptions={entityTypeOptions}
        permanentDeleteItem={rb.permanentDeleteItemModal}
        purgeModalOpen={rb.purgeModalOpen}
        actionLoading={rb.actionLoading}
        onClosePermanentDelete={() => rb.setPermanentDeleteItemModal(null)}
        onConfirmPermanentDelete={rb.handleConfirmPermanentDelete}
        onClosePurge={() => rb.setPurgeModalOpen(false)}
        onConfirmPurge={rb.handleConfirmPurge}
      />
    </div>
  );
};

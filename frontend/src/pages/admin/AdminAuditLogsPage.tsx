import React from 'react';
import { Activity, RefreshCw, ShieldCheck } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { AUDIT_CATEGORIES, useAdminAuditLogs } from '../../components/admin/audit-logs/useAdminAuditLogs';
import { AuditLogsTable } from '../../components/admin/audit-logs/AuditLogsTable';
import { AuditLogDetailModal } from '../../components/admin/audit-logs/AuditLogDetailModal';

export const AdminAuditLogsPage: React.FC = () => {
  const a = useAdminAuditLogs();

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#E8DDD7]">
        <div>
          <Badge variant="primary" icon={<ShieldCheck className="w-3.5 h-3.5" />}>Platform Governance & Accountability</Badge>
          <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#2D1F23] mt-1.5 flex items-center gap-2.5">
            <Activity className="w-7 h-7 text-[#63474D]" />
            System-Wide Audit Logs
          </h1>
          <p className="text-xs text-[#756366] mt-1">
            Immutable ledger tracking accounts, badge grants & revocations, event publishing, moderation, and security events.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => a.fetchLogs(a.page, a.selectedCategory, a.debouncedSearch)}
            isLoading={a.loading}
            className="text-xs flex items-center gap-1.5 border-[#E8DDD7] text-[#63474D] hover:bg-[#FAF7F5]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Logs</span>
          </Button>
          <Badge variant="tertiary" className="text-xs py-1 px-3">{a.totalRecords} Total Records</Badge>
        </div>
      </div>

      <div className="overflow-x-auto pb-1 scrollbar-none">
        <div className="flex items-center gap-2 min-w-max">
          {AUDIT_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const count = a.categoryCounts[cat.key] ?? (cat.key === 'ALL' ? a.totalRecords : 0);
            const isSelected = a.selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => { a.setSelectedCategory(cat.key); a.setPage(1); }}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-semibold transition-all cursor-pointer border ${
                  isSelected ? 'bg-[#63474D] text-white border-[#63474D] shadow-xs' : 'bg-white text-[#756366] border-[#E8DDD7] hover:bg-[#FAF7F5] hover:text-[#2D1F23]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-[#AA767C]'}`} />
                <span>{cat.label}</span>
                {count !== undefined && count > 0 && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${isSelected ? 'bg-white/20 text-white' : 'bg-[#FAF7F5] text-[#756366] border border-[#E8DDD7]'}`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <AuditLogsTable
        logs={a.logs}
        loading={a.loading}
        page={a.page}
        totalPages={a.totalPages}
        totalRecords={a.totalRecords}
        searchQuery={a.searchQuery}
        onSearchChange={a.setSearchQuery}
        onPageChange={a.setPage}
        onInspect={a.setViewDetailsLog}
      />

      <AuditLogDetailModal log={a.viewDetailsLog} onClose={() => a.setViewDetailsLog(null)} />
    </div>
  );
};

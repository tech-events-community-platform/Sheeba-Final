import React from 'react';
import { ChevronLeft, ChevronRight, History, Info, RotateCcw } from 'lucide-react';
import type { LandingPageVersionRecord, LandingVersionAction } from '../../../types/landing';

interface LandingVersionHistoryPanelProps {
  versions: LandingPageVersionRecord[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
  publishedVersionNumber: number;
  loading: boolean;
  mutating: boolean;
  onPageChange: (page: number) => void;
  onRequestRestore: (version: LandingPageVersionRecord) => void;
}

const ACTION_BADGE_MAP: Record<LandingVersionAction, { label: string; className: string }> = {
  baseline: {
    label: 'Original Baseline',
    className: 'bg-stone-100 text-stone-700 border-stone-200',
  },
  publish: {
    label: 'Published',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  restore_baseline: {
    label: 'Baseline Restore',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  rollback: {
    label: 'Rollback',
    className: 'bg-purple-50 text-purple-800 border-purple-200',
  },
};

export const LandingVersionHistoryPanel: React.FC<LandingVersionHistoryPanelProps> = ({
  versions,
  pagination,
  publishedVersionNumber,
  loading,
  mutating,
  onPageChange,
  onRequestRestore,
}) => {
  return (
    <div className="space-y-5">
      <div className="pb-4 border-b border-[#E8DDD7] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-[#2D1F23] flex items-center gap-2">
            <History className="w-5 h-5 text-[#63474D]" />
            <span>Version History</span>
          </h2>
          <p className="text-xs text-[#756366] mt-0.5">
            Immutable snapshots of published landing page versions ({pagination.total} recorded).
          </p>
        </div>
      </div>

      <div className="p-3.5 rounded-2xl bg-[#FAF7F5] border border-[#E8DDD7] flex items-start gap-2.5 text-xs text-[#756366]">
        <Info className="w-4 h-4 text-[#63474D] shrink-0 mt-0.5" />
        <span>
          Restoring a historical version copies that snapshot into your <strong>draft only</strong>. Public visitors will not see the restored content until you click <strong>Publish</strong>.
        </span>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs font-semibold text-[#756366]">
          Loading version history...
        </div>
      ) : versions.length === 0 ? (
        <div className="py-12 text-center text-xs text-[#756366] bg-[#FAF7F5] rounded-2xl border border-[#E8DDD7]">
          No version snapshots recorded yet.
        </div>
      ) : (
        <div className="space-y-3">
          {versions.map((ver) => {
            const badge = ACTION_BADGE_MAP[ver.actionType] || ACTION_BADGE_MAP.publish;
            const isLive = ver.versionNumber === publishedVersionNumber;
            const author = ver.createdByName || ver.createdByEmail || 'System';

            return (
              <div
                key={ver.id}
                className="p-4 rounded-2xl border border-[#E8DDD7] bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-serif text-sm font-bold text-[#2D1F23]">
                      Version v{ver.versionNumber}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge.className}`}>
                      {badge.label}
                    </span>
                    {isLive && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#63474D] text-white">
                        Currently Live
                      </span>
                    )}
                  </div>

                  {ver.changeSummary && (
                    <p className="text-xs text-[#2D1F23] font-medium">{ver.changeSummary}</p>
                  )}

                  <p className="text-[11px] text-[#756366]">
                    By <strong>{author}</strong> •{' '}
                    {new Date(ver.createdAt).toLocaleString()}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={mutating}
                  onClick={() => onRequestRestore(ver)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E8DDD7] bg-[#FAF7F5] hover:bg-[#F4EFEB] text-[#63474D] text-xs font-bold transition-colors disabled:opacity-45 cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore into Draft</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-2 border-t border-[#E8DDD7] text-xs text-[#756366]">
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={loading || pagination.page <= 1}
              onClick={() => onPageChange(pagination.page - 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E8DDD7] bg-white text-[#2D1F23] font-semibold hover:bg-[#FAF7F5] disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              disabled={loading || pagination.page >= pagination.totalPages}
              onClick={() => onPageChange(pagination.page + 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E8DDD7] bg-white text-[#2D1F23] font-semibold hover:bg-[#FAF7F5] disabled:opacity-40 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

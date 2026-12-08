import React from 'react';
import { Search, Trash2 } from 'lucide-react';
import type { RecycleBinItem, RecycleBinStats } from '../../types/recycleBin';
import type { EntityTypeOption, RecycleBinRole } from './recycleBinConfig';
import { RecycleBinItemCard } from './RecycleBinItemCard';

interface RecycleBinItemsListProps {
  role: RecycleBinRole;
  entityTypeOptions: EntityTypeOption[];
  stats: RecycleBinStats | null;
  loading: boolean;
  sortedItems: RecycleBinItem[];
  selectedType: string;
  setSelectedType: (t: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  sortBy: 'days_asc' | 'days_desc' | 'deleted_desc' | 'title';
  setSortBy: (s: 'days_asc' | 'days_desc' | 'deleted_desc' | 'title') => void;
  onSelectRestore: (item: RecycleBinItem) => void;
  onSelectPermanentDelete: (item: RecycleBinItem) => void;
}

export const RecycleBinItemsList: React.FC<RecycleBinItemsListProps> = ({
  role,
  entityTypeOptions,
  stats,
  loading,
  sortedItems,
  selectedType,
  setSelectedType,
  searchQuery,
  setSearchQuery,
  sortBy,
  setSortBy,
  onSelectRestore,
  onSelectPermanentDelete,
}) => (
  <div className="space-y-4">
    <div className="bg-white p-4 rounded-xl border border-[#E8DDD7] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
        <button
          type="button"
          onClick={() => setSelectedType('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            selectedType === 'all'
              ? 'bg-[#63474D] text-white'
              : 'bg-[#FAF7F5] text-gray-700 hover:bg-[#E8DDD7]'
          }`}
        >
          All ({stats?.totalItems || 0})
        </button>

        {entityTypeOptions.map((opt) => {
          const Icon = opt.icon;
          const count = stats?.byType?.[opt.type] || 0;
          return (
            <button
              key={opt.type}
              type="button"
              onClick={() => setSelectedType(opt.type)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 transition-colors cursor-pointer ${
                selectedType === opt.type
                  ? 'bg-[#63474D] text-white'
                  : 'bg-[#FAF7F5] text-gray-700 hover:bg-[#E8DDD7]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{opt.label}</span>
              {count > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 text-current">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 sm:w-64">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search deleted items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#FAF7F5] border border-[#E8DDD7] rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#AA767C]"
          />
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          aria-label="Sort deleted items"
          className="text-xs bg-[#FAF7F5] border border-[#E8DDD7] rounded-lg px-2.5 py-1.5 text-gray-700 font-medium focus:outline-hidden focus:ring-1 focus:ring-[#AA767C] cursor-pointer"
        >
          <option value="days_asc">Expiring Soonest</option>
          <option value="days_desc">Most Days Left</option>
          <option value="deleted_desc">Recently Deleted</option>
          <option value="title">Title (A-Z)</option>
        </select>
      </div>
    </div>

    {loading ? (
      <div className="bg-white rounded-2xl border border-[#E8DDD7] p-16 text-center shadow-xs">
        <div className="w-8 h-8 border-3 border-[#63474D] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm font-medium text-gray-600">
          Retrieving authorized Recycle Bin items...
        </p>
      </div>
    ) : sortedItems.length === 0 ? (
      <div className="bg-white rounded-2xl border border-[#E8DDD7] p-12 text-center shadow-xs">
        <div className="w-12 h-12 rounded-full bg-[#FAF7F5] text-gray-400 flex items-center justify-center mx-auto mb-3">
          <Trash2 className="w-6 h-6 text-gray-400" />
        </div>
        <h3 className="text-base font-bold text-[#2D1F23]">Recycle Bin is Empty</h3>
        <p className="text-xs text-gray-500 max-w-md mx-auto mt-1">
          {searchQuery || selectedType !== 'all'
            ? 'No items matched your current filter or search criteria.'
            : 'You have no deleted items in your Recycle Bin. Items soft-deleted in this workspace will appear here for 30 days.'}
        </p>
      </div>
    ) : (
      <div className="space-y-3">
        {sortedItems.map((item) => (
          <RecycleBinItemCard
            key={`${item.entityType}-${item.id}`}
            item={item}
            role={role}
            entityTypeOptions={entityTypeOptions}
            onSelectRestore={onSelectRestore}
            onSelectPermanentDelete={onSelectPermanentDelete}
          />
        ))}
      </div>
    )}
  </div>
);

import React from 'react';
import { Building2, Clock, RotateCcw, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { Button } from '../../ui/Button';

interface ExhibitorExploreHeroProps {
  search: string;
  selectedCategory: string;
  onSearchChange: (val: string) => void;
  onSearchSubmit: (e: React.FormEvent) => void;
  onSelectCategory: (cat: string) => void;
  onClearFilters: () => void;
}

const CATEGORIES = ['all', 'Tech', 'Workshop', 'Hackathon', 'Meetup', 'Conference'];

export const ExhibitorExploreHero: React.FC<ExhibitorExploreHeroProps> = ({
  search, selectedCategory, onSearchChange, onSearchSubmit, onSelectCategory, onClearFilters,
}) => (
  <>
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1E1317] via-[#2D1F23] to-[#3D252C] border border-[#63474D]/30 p-6 sm:p-10 lg:p-12 text-white shadow-xl space-y-6">
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#FFA686]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-[#AA767C]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none opacity-40" />

      <div className="relative z-10 max-w-3xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-[#FFD0C2] shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-[#FFA686]" />
          <span>Curated Exhibitor Opportunities</span>
        </div>

        <h1 className="font-serif font-black text-2xl sm:text-4xl lg:text-5xl tracking-tight text-white leading-tight">
          Discover Exhibitor Calls &amp;{' '}
          <span className="bg-gradient-to-r from-[#FFA686] via-[#FFD0C2] to-white bg-clip-text text-transparent">
            Book Prime Booths
          </span>
        </h1>

        <p className="text-xs sm:text-sm lg:text-base text-gray-200/90 leading-relaxed font-normal">
          Showcase your brand, launch cutting-edge products, and connect with high-intent event audiences. Explore active exhibitor calls, review transparent booth terms, and apply with zero upfront payment until confirmed.
        </p>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-gray-300 backdrop-blur-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /><span>Zero Upfront Fee to Apply</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-gray-300 backdrop-blur-xs">
            <Building2 className="w-3.5 h-3.5 text-[#FFA686]" /><span>Verified Event Organizers</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-gray-300 backdrop-blur-xs">
            <Clock className="w-3.5 h-3.5 text-amber-300" /><span>Fast Application Review</span>
          </div>
        </div>
      </div>

      <form onSubmit={onSearchSubmit} className="relative z-10 flex flex-col sm:flex-row gap-2.5 pt-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by event title, venue location, or exhibitor specs..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-xs sm:text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FFA686] focus:border-transparent transition-all shadow-inner"
          />
        </div>
        <Button type="submit" variant="primary" size="md" className="shrink-0 bg-gradient-to-r from-[#FFA686] to-[#ffb69b] hover:from-[#ff9c78] hover:to-[#ffa686] text-[#2D1F23] font-bold shadow-md shadow-[#FFA686]/20 rounded-2xl px-6 py-3 text-xs sm:text-sm transition-all">
          Search Opportunities
        </Button>
        {(search || selectedCategory !== 'all') && (
          <Button type="button" variant="outline" size="md" onClick={onClearFilters} className="shrink-0 text-white border-white/30 hover:bg-white/10 rounded-2xl px-4 py-3 text-xs transition-all" icon={<RotateCcw className="w-3.5 h-3.5" />}>
            Reset
          </Button>
        )}
      </form>
    </div>

    <div className="flex flex-wrap items-center gap-2">
      {CATEGORIES.map((cat) => (
        <button
          key={cat}
          type="button"
          onClick={() => onSelectCategory(cat)}
          className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer capitalize ${
            selectedCategory === cat
              ? 'bg-[#63474D] text-white shadow-sm ring-2 ring-[#63474D]/20'
              : 'bg-white border border-[#E8DDD7] text-gray-600 hover:bg-gray-50 hover:text-[#63474D]'
          }`}
        >
          {cat === 'all' ? 'All Categories' : cat}
        </button>
      ))}
    </div>
  </>
);

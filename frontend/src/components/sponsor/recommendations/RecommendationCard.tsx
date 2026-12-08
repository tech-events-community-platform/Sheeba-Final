import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { Button } from '../../ui/Button';
import type { ScoredEventRecommendation } from '../../../types/matching';

interface RecommendationCardProps {
  item: ScoredEventRecommendation;
  rank: number;
  isExpanded: boolean;
  onToggleBreakdown: (eventId: string) => void;
}

const SCORE_METRICS: Array<{
  key: keyof ScoredEventRecommendation['scoreBreakdown'];
  label: string;
  barClass: string;
}> = [
  { key: 'semanticRelevance', label: 'Semantic Similarity', barClass: 'bg-[#63474D]' },
  { key: 'categoryFit', label: 'Category Match', barClass: 'bg-[#63474D]' },
  { key: 'audienceSkillFit', label: 'Audience / Skills', barClass: 'bg-[#63474D]' },
  { key: 'eventCredibility', label: 'Verified Credibility', barClass: 'bg-[#2A7B5F]' },
];

function getRankBadgeClass(rank: number): string {
  if (rank === 1) return 'bg-amber-100 text-amber-900 border border-amber-300';
  if (rank === 2) return 'bg-slate-100 text-slate-800 border border-slate-300';
  if (rank === 3) return 'bg-orange-100 text-orange-900 border border-orange-300';
  return 'bg-[#FAF7F5] text-[#63474D] border border-[#E8DDD7]';
}

function getScoreBadgeColor(overallScore: number): string {
  if (overallScore >= 80) return 'from-[#2A7B5F] to-[#1E5C46] text-white';
  if (overallScore >= 65) return 'from-[#63474D] to-[#453136] text-white';
  return 'from-gray-700 to-gray-800 text-white';
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  item,
  rank,
  isExpanded,
  onToggleBreakdown,
}) => {
  const ev = item.event;

  return (
    <div className="bg-white border border-[#E8DDD7] rounded-3xl p-5 sm:p-6 shadow-xs hover:border-[#63474D]/40 transition-all duration-200 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-xs font-bold font-mono tracking-tight ${getRankBadgeClass(rank)}`}
          >
            #{rank} Top Match
          </span>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 capitalize font-medium">
            {ev.category}
          </span>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#FFA686]/20 text-[#63474D] capitalize font-medium">
            {ev.eventType}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`px-3 py-1 rounded-full bg-gradient-to-r ${getScoreBadgeColor(item.overallScore)} text-xs font-bold tracking-wide shadow-xs flex items-center gap-1.5`}
          >
            <Sparkles className="w-3 h-3 text-[#FFA686]" />
            <span>{item.overallScore}% Match</span>
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <h3 className="font-serif text-xl font-bold text-[#2D1F23] hover:text-[#63474D] transition-colors">
          <Link to={`/events/${ev.id}`}>{ev.title}</Link>
        </h3>
        {ev.description && (
          <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed font-light">
            {ev.description}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[#E8DDD7]/60 text-xs">
        <div className="flex items-center gap-1.5 text-gray-600">
          <Calendar className="w-3.5 h-3.5 text-[#63474D] shrink-0" />
          <span className="truncate">
            {ev.eventDate
              ? new Date(ev.eventDate).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })
              : 'Upcoming'}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-gray-600">
          <MapPin className="w-3.5 h-3.5 text-[#63474D] shrink-0" />
          <span className="truncate">{ev.location}</span>
        </div>
        <div className="flex items-center gap-1.5 text-gray-600">
          <Users className="w-3.5 h-3.5 text-[#63474D] shrink-0" />
          <span>
            <strong>{ev.registeredCount}</strong> registered
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[#2A7B5F] font-medium">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>
            {ev.checkedInCount > 0 ? `${ev.checkedInCount} verified check-ins` : 'Registration open'}
          </span>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-[#FAF7F5] border border-[#E8DDD7]/80 space-y-2.5">
        <div className="flex items-start gap-2">
          <div className="w-5 h-5 rounded-full bg-[#63474D]/10 text-[#63474D] flex items-center justify-center shrink-0 mt-0.5">
            <Sparkles className="w-3 h-3 text-[#FFA686]" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#2D1F23]">{item.explanation.primaryReason}</p>
            <ul className="space-y-1 text-[11px] text-gray-600">
              {item.explanation.evidence.map((evItem, evIdx) => (
                <li key={evIdx} className="flex items-center gap-1.5">
                  <span className="w-1 h-1 rounded-full bg-[#63474D] shrink-0" />
                  <span>{evItem}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {item.explanation.strengths && item.explanation.strengths.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {item.explanation.strengths.map((str, sIdx) => (
              <span
                key={sIdx}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-[#E8DDD7] text-[10.5px] font-medium text-[#63474D]"
              >
                <CheckCircle2 className="w-3 h-3 text-[#2A7B5F]" />
                <span>{str}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      <div>
        <button
          onClick={() => onToggleBreakdown(ev.id)}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500 hover:text-[#63474D] transition-colors"
        >
          <span>{isExpanded ? 'Hide Score Breakdown' : 'View Scoring Breakdown'}</span>
          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {isExpanded && (
          <div className="mt-3 p-4 rounded-xl bg-gray-50 border border-gray-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs animate-fade-in">
            {SCORE_METRICS.map(({ key, label, barClass }) => {
              const pct = item.scoreBreakdown[key] * 100;
              return (
                <div key={key}>
                  <span className="text-[10px] text-gray-500 uppercase tracking-wider block">
                    {label}
                  </span>
                  <div className="font-mono font-bold text-gray-800 text-sm mt-0.5">
                    {Math.round(pct)}%
                  </div>
                  <div className="w-full bg-gray-200 h-1.5 rounded-full mt-1 overflow-hidden">
                    <div className={`${barClass} h-full rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="text-[11px] text-gray-400">
          Event ID: <span className="font-mono">{ev.id.slice(0, 8)}</span>
        </div>
        <div className="flex items-center gap-2">
          <Link to={`/events/${ev.id}`}>
            <Button size="sm" variant="outline">
              View Event
            </Button>
          </Link>
          <Link to={`/sponsor/explore?search=${encodeURIComponent(ev.title)}`}>
            <Button size="sm" variant="primary" icon={<ArrowRight className="w-3.5 h-3.5" />}>
              Explore Sponsorship Deals
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

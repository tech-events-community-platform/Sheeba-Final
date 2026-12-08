import React from 'react';
import { Link } from 'react-router-dom';
import { Copy, ExternalLink, Globe, HelpCircle, QrCode, Store, User } from 'lucide-react';
import type { Event } from '../../../types/event';
import { Button } from '../../ui/Button';

interface EventDetailSettingsBarProps {
  event: Event;
  rosterCount: number;
  copiedLink: boolean;
  togglingPublicize: boolean;
  activeMainTab: 'attendees' | 'exhibitors' | 'scanners';
  setActiveMainTab: (t: 'attendees' | 'exhibitors' | 'scanners') => void;
  onCopyLink: () => void;
  onTogglePublicize: () => void;
  onOpenEditQuestions: () => void;
}

export const EventDetailSettingsBar: React.FC<EventDetailSettingsBarProps> = ({
  event, rosterCount, copiedLink, togglingPublicize, activeMainTab,
  setActiveMainTab, onCopyLink, onTogglePublicize, onOpenEditQuestions,
}) => (
  <>
    <div className="space-y-6">
      <div className="pt-3 border-t border-gray-100 space-y-1.5">
        <span className="text-[10px] uppercase font-bold text-[#756366] block">Public Registration Link</span>
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-xs text-[#2D1F23] bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-xl select-all">
            {window.location.origin}/e/{event.shareLinkToken}
          </span>
          <button type="button" onClick={onCopyLink} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl text-xs font-semibold text-[#2D1F23] transition-colors cursor-pointer">
            {copiedLink ? <img src="/tick.webp" alt="Copied" className="w-3.5 h-3.5 object-contain shrink-0" /> : <Copy className="w-3.5 h-3.5 text-[#AA767C]" />}
            <span>{copiedLink ? 'Copied' : 'link'}</span>
          </button>
          <Link to={`/e/${event.shareLinkToken}`} target="_blank" className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#63474D] text-white rounded-xl text-xs font-semibold hover:bg-[#523a3f] transition-colors">
            <span>Preview</span><ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <div className="pt-3 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <span className="text-[10px] uppercase font-bold text-[#756366] block">Sheeba Community Discovery</span>
          <p className="text-xs text-[#2D1F23] font-medium">
            {event.isPublicityModerated
              ? `Public Discovery Suspended by Administration: ${event.publicityTakedownReason || 'Policy review'}. Direct share link remains active.`
              : event.isPublicized
                ? 'Publicized in Sheeba Discovery (Attendees can discover and register from community feed)'
                : 'Direct Share Link Only (Private: only people with your direct URL can register)'}
          </p>
        </div>
        <button
          type="button"
          disabled={togglingPublicize || Boolean(event.isPublicityModerated)}
          onClick={onTogglePublicize}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${event.isPublicityModerated
            ? 'bg-rose-50 text-rose-700 border border-rose-300 cursor-not-allowed opacity-90'
            : event.isPublicized
              ? 'bg-[#EAF4EF] text-[#2A7B5F] hover:bg-[#d8ece1] border border-[#2A7B5F]/30 cursor-pointer'
              : 'bg-gray-100 text-[#63474D] hover:bg-gray-200 border border-gray-200 cursor-pointer'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{togglingPublicize ? 'Updating...' : event.isPublicityModerated ? 'Discovery Suspended by Admin' : event.isPublicized ? 'Publicized in Discovery (Click to make Private)' : 'Publicize in Sheeba'}</span>
        </button>
      </div>

      <div className="pt-3 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <span className="text-[10px] uppercase font-bold text-[#756366] block">Registration Form Questions</span>
          <p className="text-xs text-[#2D1F23] font-medium">
            {event.customQuestions && event.customQuestions.length > 0
              ? `${event.customQuestions.length} custom question${event.customQuestions.length === 1 ? '' : 's'} active on the public registration link`
              : 'No custom questions set (Attendees only provide basic info)'}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onOpenEditQuestions} icon={<HelpCircle className="w-3.5 h-3.5 text-[#63474D]" />} className="self-start sm:self-auto cursor-pointer">
          Edit Question
        </Button>
      </div>
    </div>

    <div className="flex items-center gap-2 border-b border-gray-200/80 pb-3">
      <button type="button" onClick={() => setActiveMainTab('attendees')} className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${activeMainTab === 'attendees' ? 'bg-[#63474D] text-white shadow-2xs' : 'bg-[#FAF7F5] text-[#756366] hover:text-[#2D1F23]'}`}>
        <User className="w-4 h-4" /><span>Attendees & Passes ({rosterCount})</span>
      </button>
      <button type="button" onClick={() => setActiveMainTab('exhibitors')} className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${activeMainTab === 'exhibitors' ? 'bg-[#63474D] text-white shadow-2xs' : 'bg-[#FAF7F5] text-[#756366] hover:text-[#2D1F23]'}`}>
        <Store className="w-4 h-4" /><span>Exhibitors & Booths</span>
      </button>
      <button type="button" onClick={() => setActiveMainTab('scanners')} className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${activeMainTab === 'scanners' ? 'bg-[#63474D] text-white shadow-2xs' : 'bg-[#FAF7F5] text-[#756366] hover:text-[#2D1F23]'}`}>
        <QrCode className="w-4 h-4" /><span>Door Staff & Scanners</span>
      </button>
    </div>
  </>
);

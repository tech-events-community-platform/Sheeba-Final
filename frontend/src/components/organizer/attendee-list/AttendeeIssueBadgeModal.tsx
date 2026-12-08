import React from 'react';
import { Award, Check, Sparkles, X } from 'lucide-react';
import type { AttendeeRosterItem, BadgeCode } from '../../../types/attendance';

interface AttendeeIssueBadgeModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetAttendee: AttendeeRosterItem | null;
  selectedCount: number;
  eventTitle?: string;
  badgeToAward: BadgeCode;
  setBadgeToAward: (b: BadgeCode) => void;
  badgeDomain: string;
  setBadgeDomain: (d: string) => void;
  endorsementNote: string;
  setEndorsementNote: (n: string) => void;
  isAwarding: boolean;
  onConfirm: () => void;
}

const BADGE_OPTIONS: { code: BadgeCode; label: string; icon: string; desc: string }[] = [
  { code: 'attended', label: 'Attended Badge', icon: '🎟️', desc: 'Proof of presence & physical/virtual attendance verification' },
  { code: 'participant', label: 'Participant Badge', icon: '🎖️', desc: 'Active project submission & hands-on track completion' },
  { code: 'winner', label: 'Winner / Champion Badge', icon: '🏆', desc: 'Hackathon champion, top podium award, or category winner' },
  { code: 'speaker', label: 'Speaker / Keynote Badge', icon: '🎤', desc: 'Workshop instructor, keynote speaker, or expert panelist' },
];

const DOMAIN_OPTIONS = [
  'Frontend Architecture & React', 'AI & Machine Learning Engineering', 'Backend Systems & Cloud Infrastructure',
  'Mobile Application Development', 'UI/UX & Product Design', 'Web3 & Smart Contract Engineering',
  'Open Source Ecosystem Contribution', 'Founder & Product Pitch',
];

export const AttendeeIssueBadgeModal: React.FC<AttendeeIssueBadgeModalProps> = ({
  isOpen, onClose, targetAttendee, selectedCount, eventTitle,
  badgeToAward, setBadgeToAward, badgeDomain, setBadgeDomain, endorsementNote, setEndorsementNote, isAwarding, onConfirm,
}) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div onClick={onClose} className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity" />
      <div className="relative bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-gray-100 z-10 space-y-6">
        <div className="flex items-start justify-between pb-3 border-b border-gray-100">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#C84B18]"><Award className="w-4 h-4" /><span>Issue & Endorse Badge</span></div>
            <h3 className="font-serif font-bold text-xl text-[#0e0622]">
              {targetAttendee ? `Give Badge to ${targetAttendee.name}` : `Approve Badges for ${selectedCount} Attendees`}
            </h3>
            <p className="text-xs text-gray-500 font-light">{eventTitle || 'Selected Event'} • Verifiable profile credentials</p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"><X className="w-5 h-5" /></button>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-gray-600 block">1. Select Badge Tier / Type</label>
          <div className="grid grid-cols-2 gap-2.5">
            {BADGE_OPTIONS.map((opt) => (
              <button key={opt.code} type="button" onClick={() => setBadgeToAward(opt.code)} className={`p-3 rounded-2xl text-left border transition-all cursor-pointer flex flex-col justify-between ${badgeToAward === opt.code ? 'bg-[#fcf7f8] border-2 border-[#C84B18] shadow-xs' : 'bg-white border-gray-200 hover:border-gray-300'}`}>
                <div className="flex items-center justify-between"><span className="text-xl select-none">{opt.icon}</span>{badgeToAward === opt.code && <Check className="w-3.5 h-3.5 text-[#C84B18]" />}</div>
                <div className="mt-1.5"><p className="font-serif font-bold text-xs text-[#0e0622]">{opt.label}</p><p className="text-[10px] text-gray-500 font-light mt-0.5 leading-snug">{opt.desc}</p></div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-gray-600 block">2. Technical Track / Specialization Area</label>
          <select value={badgeDomain} onChange={(e) => setBadgeDomain(e.target.value)} className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-[#0e0622] focus:outline-none focus:ring-2 focus:ring-[#C84B18]">
            {DOMAIN_OPTIONS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-gray-600 block">3. Organizer Achievement Endorsement (Public on Profile)</label>
          <textarea rows={2} value={endorsementNote} onChange={(e) => setEndorsementNote(e.target.value)} className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-[#0e0622] focus:outline-none focus:ring-2 focus:ring-[#C84B18]" placeholder="Describe milestone achievements, track completion, or project specifics..." />
        </div>

        <div className="pt-2 border-t border-gray-100 flex items-center justify-end gap-3">
          <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold transition-colors cursor-pointer">Cancel</button>
          <button type="button" onClick={onConfirm} disabled={isAwarding} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C84B18] hover:bg-[#b04014] text-white text-xs font-bold shadow-xs transition-all active:scale-98 cursor-pointer disabled:opacity-50">
            <Sparkles className="w-4 h-4" /><span>{isAwarding ? 'Signing & Minting Badges...' : 'Approve & Issue Badge'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

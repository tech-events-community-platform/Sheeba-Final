import React from 'react';
import { AlertCircle, Check, Copy, ExternalLink, FileText, Mail, Phone, RotateCcw, XCircle } from 'lucide-react';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';
import type { ISponsorshipApplication } from '../../../types/sponsorship';
import { extractDeckUrls } from './useAdminModeration';

interface PitchPreviewModalProps {
  previewPitch: ISponsorshipApplication | null;
  copiedLinkIndex: number | null;
  onClose: () => void;
  onCopyLink: (url: string, index: number) => void;
  onRestore: (pitch: ISponsorshipApplication) => void;
  onTakedown: (pitch: ISponsorshipApplication) => void;
}

export const PitchPreviewModal: React.FC<PitchPreviewModalProps> = ({
  previewPitch,
  copiedLinkIndex,
  onClose,
  onCopyLink,
  onRestore,
  onTakedown,
}) => (
  <Modal isOpen={!!previewPitch} onClose={onClose} title="Organizer Sponsorship Pitch Inspection" maxWidth="2xl">
    {previewPitch && (
      <div className="space-y-5 text-xs text-[#2D1F23]">
        <div className="p-4 rounded-2xl bg-[#FAF7F5] border border-[#E8DDD7] flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-bold text-base text-[#2D1F23]">{previewPitch.event_title}</span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#FFA686]/20 text-[#63474D] border border-[#FFA686]/30">{previewPitch.category}</span>
            </div>
            <div className="text-[11px] text-[#756366]">
              Organizer: <strong>{previewPitch.organizer_name}</strong> ({previewPitch.organizer_organization || 'Community Host'})
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-[#756366]">
              <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-[#63474D]" />{previewPitch.contact_email}</span>
              <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-[#63474D]" />{previewPitch.contact_phone}</span>
            </div>
          </div>
          {previewPitch.is_taken_down ? <Badge variant="error">Moderated / Taken Down</Badge> : <Badge variant="success">Live in Marketplace</Badge>}
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase tracking-wider text-[#756366]">Pitch Overview</label>
          <div className="p-3.5 rounded-xl bg-white border border-[#E8DDD7] text-xs leading-relaxed whitespace-pre-wrap">{previewPitch.description}</div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3 rounded-xl bg-white border border-[#E8DDD7]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#756366]">Funding Goal</p>
            <p className="font-bold text-xs text-[#63474D] mt-1">{Number(previewPitch.funding_goal).toLocaleString()} {previewPitch.currency || 'ETB'}</p>
          </div>
          <div className="p-3 rounded-xl bg-white border border-[#E8DDD7]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#756366]">Expected Attendees</p>
            <p className="font-bold text-xs text-[#2D1F23] mt-1">{previewPitch.expected_attendees?.toLocaleString()} attendees</p>
          </div>
          <div className="p-3 rounded-xl bg-white border border-[#E8DDD7]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#756366]">Event Location</p>
            <p className="font-semibold text-xs text-[#2D1F23] mt-1 truncate">{previewPitch.location}</p>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase tracking-wider text-[#756366]">Configured Packages & Perks</label>
          <div className="space-y-2">
            {previewPitch.packages?.length ? (
              previewPitch.packages.map((pkg, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-[#FAF7F5] border border-[#E8DDD7] flex items-start justify-between gap-3">
                  <div>
                    <span className="font-bold text-xs text-[#2D1F23]">{pkg.name}</span>
                    <p className="text-[11px] text-[#756366] mt-0.5">{pkg.perks || 'No perks specified'}</p>
                  </div>
                  <span className="font-serif font-bold text-xs text-[#63474D] shrink-0">{Number(pkg.amount).toLocaleString()} {previewPitch.currency || 'ETB'}</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-stone-500 italic">No packages specified.</p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase tracking-wider text-[#756366] flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-[#63474D]" />Event Materials, Reports & Pitch Decks
          </label>
          {extractDeckUrls(previewPitch.pitch_deck_url).length > 0 ? (
            <div className="space-y-2">
              {extractDeckUrls(previewPitch.pitch_deck_url).map((url, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-white border border-[#E8DDD7] flex items-center justify-between gap-3 shadow-2xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-[#63474D] shrink-0" />
                    <span className="font-mono text-xs text-[#2D1F23] truncate max-w-sm sm:max-w-md">{url}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button type="button" onClick={() => onCopyLink(url, idx)} className="p-1.5 rounded-lg border border-[#E8DDD7] hover:bg-[#FAF7F5] text-[#63474D] transition-colors cursor-pointer" title="Copy Link">
                      {copiedLinkIndex === idx ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    <a href={url} target="_blank" rel="noopener noreferrer" className="px-3 py-1 rounded-lg bg-[#63474D] hover:bg-[#523a3f] text-white text-xs font-bold inline-flex items-center gap-1 transition-all">
                      <ExternalLink className="w-3 h-3" />Safe Preview / Open
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-[#FAF7F5] border border-[#E8DDD7] text-xs text-[#756366] italic">
              No pitch deck or event reports attached to this submission.
            </div>
          )}
        </div>

        {previewPitch.is_taken_down && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-1">
            <p className="font-bold flex items-center gap-1 text-rose-800"><AlertCircle className="w-3.5 h-3.5 text-rose-600" />Code of Conduct Takedown Notice:</p>
            <p className="text-rose-700 whitespace-pre-wrap">"{previewPitch.takedown_reason}"</p>
          </div>
        )}

        <div className="pt-3 border-t border-[#E8DDD7] flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
          {previewPitch.is_taken_down ? (
            <Button size="sm" variant="primary" onClick={() => { onRestore(previewPitch); onClose(); }} className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs">
              <RotateCcw className="w-3 h-3 mr-1" />Reinstate Pitch
            </Button>
          ) : (
            <Button size="sm" variant="outline" onClick={() => { onTakedown(previewPitch); onClose(); }} className="border-rose-300 text-rose-700 hover:bg-rose-50 font-bold text-xs">
              <XCircle className="w-3.5 h-3.5 mr-1 text-rose-600" />Take Down Pitch
            </Button>
          )}
        </div>
      </div>
    )}
  </Modal>
);

import React from 'react';
import { AlertCircle, ExternalLink, Mail, Phone, RotateCcw, XCircle } from 'lucide-react';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';

interface EventPreviewModalProps {
  previewEvent: any | null;
  onClose: () => void;
  onRestore: (evt: any) => void;
  onTakedown: (evt: any) => void;
}

export const EventPreviewModal: React.FC<EventPreviewModalProps> = ({
  previewEvent,
  onClose,
  onRestore,
  onTakedown,
}) => (
  <Modal isOpen={!!previewEvent} onClose={onClose} title="Event Oversight & Materials Inspection" maxWidth="2xl">
    {previewEvent && (
      <div className="space-y-5 text-xs text-[#2D1F23]">
        {(previewEvent.banner_url || previewEvent.poster_image_url) && (
          <div className="rounded-2xl overflow-hidden border border-[#E8DDD7] bg-stone-900 relative group">
            <img src={previewEvent.banner_url || previewEvent.poster_image_url} alt={previewEvent.title} className="w-full h-48 sm:h-56 object-cover" />
            <div className="absolute bottom-3 right-3 flex items-center gap-2">
              <a
                href={previewEvent.banner_url || previewEvent.poster_image_url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-xl bg-black/75 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-md backdrop-blur-xs"
              >
                <ExternalLink className="w-3.5 h-3.5" />Open Original Asset
              </a>
            </div>
          </div>
        )}

        <div className="flex items-start justify-between gap-4 p-4 rounded-2xl bg-[#FAF7F5] border border-[#E8DDD7]">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-bold text-base text-[#2D1F23]">{previewEvent.title}</span>
              <Badge variant={previewEvent.is_publicized ? 'success' : 'gray'}>
                {previewEvent.is_publicized ? 'Public Discovery' : 'Direct Link Only'}
              </Badge>
            </div>
            <div className="text-[11px] text-[#756366]">
              Organizer: <strong>{previewEvent.organizer_name}</strong> ({previewEvent.organizer_organization || 'Individual'})
            </div>
            <div className="text-[11px] text-[#756366] flex items-center gap-3 pt-1">
              <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-[#63474D]" />{previewEvent.organizer_email}</span>
              {previewEvent.organizer_phone && (
                <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-[#63474D]" />{previewEvent.organizer_phone}</span>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase tracking-wider text-[#756366]">Event Description</label>
          <div className="p-3.5 rounded-xl bg-white border border-[#E8DDD7] text-xs leading-relaxed whitespace-pre-wrap">{previewEvent.description}</div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-white border border-[#E8DDD7]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#756366]">Public Registration URL</p>
            <div className="flex items-center justify-between gap-2 mt-1">
              <span className="font-mono text-[11px] text-[#63474D] truncate">/e/{previewEvent.share_link_token}</span>
              <a href={`/e/${previewEvent.share_link_token}`} target="_blank" rel="noopener noreferrer" className="text-[#63474D] hover:underline flex items-center gap-1 text-[11px] font-bold">
                Visit <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-white border border-[#E8DDD7]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#756366]">Turnout & Capacity</p>
            <p className="font-bold text-xs text-[#2D1F23] mt-1">
              {previewEvent.checked_in_count || 0} checked in / {previewEvent.registered_count || 0} registered (Cap: {previewEvent.capacity})
            </p>
          </div>
        </div>

        {previewEvent.is_publicity_moderated && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900">
            <p className="font-bold flex items-center gap-1 text-rose-800">
              <AlertCircle className="w-3.5 h-3.5 text-rose-600" />Public Discovery Taken Down By Administration:
            </p>
            <p className="mt-1 text-rose-700 whitespace-pre-wrap">"{previewEvent.publicity_takedown_reason}"</p>
          </div>
        )}

        <div className="pt-3 border-t border-[#E8DDD7] flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
          {previewEvent.is_publicity_moderated ? (
            <Button size="sm" variant="primary" onClick={() => { onRestore(previewEvent); onClose(); }} className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs">
              <RotateCcw className="w-3 h-3 mr-1" />Restore to Discovery
            </Button>
          ) : previewEvent.is_publicized ? (
            <Button size="sm" variant="outline" onClick={() => { onTakedown(previewEvent); onClose(); }} className="border-rose-300 text-rose-700 hover:bg-rose-50 font-bold text-xs">
              <XCircle className="w-3.5 h-3.5 mr-1 text-rose-600" />Take Down from Discovery
            </Button>
          ) : null}
        </div>
      </div>
    )}
  </Modal>
);

import React from 'react';
import { Copy, Download, Send, Share2, ShieldCheck, X } from 'lucide-react';
import type { Ticket } from '../../../types/ticket';
import type { User } from '../../../types/user';
import { getBadgeImage, shareRecordToSocial } from './dashboardExportHelpers';

interface DashboardExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null | undefined;
  userProfession: string;
  tickets: Ticket[];
  publicShareUrl: string;
  copied: boolean;
  onCopyLink: () => void;
  onDownloadJpg: () => void;
  onDownloadPdf: () => void;
}

export const DashboardExportModal: React.FC<DashboardExportModalProps> = ({
  isOpen,
  onClose,
  user,
  userProfession,
  tickets,
  publicShareUrl,
  copied,
  onCopyLink,
  onDownloadJpg,
  onDownloadPdf,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
      />

      <div className="relative bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-gray-100 z-10 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-[#4f0820]" />
            <h3 className="font-serif font-bold text-lg text-sheeba-dark">Export & Share Record</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#fdfafb] border border-[#e8d5d9] space-y-3.5 shadow-2xs">
          <div className="flex items-center justify-between pb-2 border-b border-[#e8d5d9]">
            <div className="flex items-center gap-3">
              <img
                src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'}
                alt={user?.name}
                className="w-11 h-11 rounded-full object-cover border border-[#4f0820]/30 shadow-2xs"
              />
              <div>
                <h4 className="font-serif font-bold text-base text-sheeba-dark leading-tight">{user?.name}</h4>
                {userProfession && <p className="text-xs text-gray-600 font-light">{userProfession}</p>}
              </div>
            </div>
            <span className="text-[10px] uppercase font-bold text-[#1b4332] bg-[#1b4332]/10 px-2 py-0.5 rounded-md flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> Verified
            </span>
          </div>

          <div className="space-y-2.5 pt-1">
            <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400 block">
              Official Verified Badges ({tickets.length})
            </span>
            <div className="space-y-2">
              {tickets.map((t) => (
                <div key={t.id} className="flex items-start gap-2.5 text-xs">
                  <img
                    src={getBadgeImage(t.eventType)}
                    alt={`${t.eventType} Badge`}
                    className="w-7 h-7 object-contain shrink-0 mix-blend-multiply mt-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-serif font-bold text-[13px] text-sheeba-dark leading-tight">
                      {t.eventTitle}
                    </p>
                    <p className="text-[11px] text-gray-500 font-light mt-0.5">
                      {t.eventDate} • {t.eventLocation}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs uppercase tracking-wider font-semibold text-gray-400">Download Formats</span>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onDownloadJpg}
              className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white border border-gray-300 text-black text-xs sm:text-sm font-semibold hover:bg-gray-50 transition-colors shadow-2xs cursor-pointer"
            >
              <Download className="w-4 h-4 text-sheeba-pink" />
              <span>Download JPG</span>
            </button>
            <button
              type="button"
              onClick={onDownloadPdf}
              className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white border border-gray-300 text-black text-xs sm:text-sm font-semibold hover:bg-gray-50 transition-colors shadow-2xs cursor-pointer"
            >
              <Download className="w-4 h-4 text-sheeba-rose" />
              <span>Download PDF / Print</span>
            </button>
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <span className="text-xs uppercase tracking-wider font-semibold text-gray-400">Share Directly</span>
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => shareRecordToSocial('linkedin', publicShareUrl)}
              className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#0077b5] text-white text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.64a1.64 1.64 0 1 0 0 3.28 1.64 1.64 0 0 0 0-3.28z" />
              </svg>
              <span>LinkedIn</span>
            </button>
            <button
              type="button"
              onClick={() => shareRecordToSocial('twitter', publicShareUrl)}
              className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-black text-white text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              <span>X / Twitter</span>
            </button>
            <button
              type="button"
              onClick={() => shareRecordToSocial('telegram', publicShareUrl)}
              className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#229ED9] text-white text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Telegram</span>
            </button>
          </div>
        </div>

        <div className="pt-2 border-t border-gray-100 flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={publicShareUrl}
            className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-mono text-gray-600 focus:outline-none"
          />
          <button
            type="button"
            onClick={onCopyLink}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-sheeba-dark text-xs font-semibold transition-colors cursor-pointer"
          >
            {copied ? <img src="/tick.webp" alt="Copied" className="w-3.5 h-3.5 object-contain shrink-0" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy Link'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

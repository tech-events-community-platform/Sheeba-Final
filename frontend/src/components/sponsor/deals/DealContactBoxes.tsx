import React from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import type { SponsorshipDealStatus } from '../../../types/sponsorship';

interface DealContactBoxesProps {
  status: SponsorshipDealStatus;
  app: {
    event_title?: string;
    contact_name?: string;
    contact_phone?: string;
    contact_email?: string;
    contact_telegram?: string;
  };
}

export const DealContactBoxes: React.FC<DealContactBoxesProps> = ({ status, app }) => {
  if (status === 'APPROVED') {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Official Sponsorship Approved — Direct Organizer Contact
          </p>
          <span className="text-[11px] text-emerald-800 font-semibold">{app.contact_name}</span>
        </div>
        <p className="text-[11px] text-emerald-800">
          Your application has been vetted and officially approved by Sheeba Administration. Connect directly with the organizer to finalize event logistics:
        </p>

        <div className="flex flex-wrap gap-2 pt-1">
          {app.contact_phone && (
            <a
              href={`tel:${app.contact_phone}`}
              className="px-3 py-1.5 rounded-lg bg-white border border-emerald-300 hover:border-emerald-500 text-xs font-semibold text-emerald-900 flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <img src="/phone-icon.webp" alt="Phone" className="w-3.5 h-3.5 object-contain" />
              <span>{app.contact_phone}</span>
            </a>
          )}

          {app.contact_email && (
            <a
              href={`mailto:${app.contact_email}?subject=Approved%20Sponsorship%20Coordination%20-%20${encodeURIComponent(app.event_title || '')}`}
              className="px-3 py-1.5 rounded-lg bg-white border border-emerald-300 hover:border-emerald-500 text-xs font-semibold text-emerald-900 flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <img src="/mail-icon.webp" alt="Email" className="w-3.5 h-3.5 object-contain" />
              <span>{app.contact_email}</span>
            </a>
          )}

          {app.contact_telegram && (
            <a
              href={
                app.contact_telegram.startsWith('http')
                  ? app.contact_telegram
                  : `https://t.me/${app.contact_telegram.replace('@', '')}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-white border border-emerald-300 hover:border-emerald-500 text-xs font-semibold text-emerald-900 flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Send className="w-3.5 h-3.5 text-sky-500" />
              <span>Telegram: {app.contact_telegram}</span>
            </a>
          )}
        </div>
      </div>
    );
  }

  if (status === 'INTERESTED') {
    return (
      <div className="bg-[#FAF7F5] border border-[#63474D]/20 rounded-2xl p-4 space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
            <img src="/phone-icon.webp" alt="Phone" className="w-3.5 h-3.5 object-contain" />
            Organizer Contact Information
          </p>
          <span className="text-[11px] text-gray-500 font-medium">{app.contact_name}</span>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {app.contact_phone && (
            <a
              href={`tel:${app.contact_phone}`}
              className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 hover:border-[#63474D] text-xs font-semibold text-gray-800 flex items-center gap-1.5 transition-colors"
            >
              <img src="/phone-icon.webp" alt="Phone" className="w-3.5 h-3.5 object-contain" />
              <span>{app.contact_phone}</span>
            </a>
          )}

          {app.contact_email && (
            <a
              href={`mailto:${app.contact_email}?subject=Sponsorship%20Inquiry%20-%20${encodeURIComponent(app.event_title || '')}`}
              className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 hover:border-[#63474D] text-xs font-semibold text-gray-800 flex items-center gap-1.5 transition-colors"
            >
              <img src="/mail-icon.webp" alt="Email" className="w-3.5 h-3.5 object-contain" />
              <span>{app.contact_email}</span>
            </a>
          )}
        </div>
      </div>
    );
  }

  return null;
};

import React from 'react';
import { PlusCircle, Send, Trash2, X } from 'lucide-react';
import { formatPhoneInput } from '../../../utils/phone';
import { getSocialConfig, SOCIAL_PLATFORMS } from './sponsorPitchConstants';

interface PitchContactSocialsEditorProps {
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  contactTelegram: string;
  onChangeField: (field: 'contact_name' | 'contact_phone' | 'contact_email' | 'contact_telegram', val: string) => void;
  socials: { platform: string; url: string }[];
  isAddSocialOpen: boolean;
  setIsAddSocialOpen: (v: boolean) => void;
  isPlatformAdded: (id: string) => boolean;
  onSelectPlatformToAdd: (id: string) => void;
  onRemoveSocial: (idx: number) => void;
  onSocialChange: (idx: number, field: 'platform' | 'url', val: string) => void;
}

export const PitchContactSocialsEditor: React.FC<PitchContactSocialsEditorProps> = ({
  contactName, contactPhone, contactEmail, contactTelegram, onChangeField,
  socials, isAddSocialOpen, setIsAddSocialOpen, isPlatformAdded,
  onSelectPlatformToAdd, onRemoveSocial, onSocialChange,
}) => (
  <>
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#AA767C]/15 shadow-xl shadow-stone-900/10 space-y-6">
      <div className="border-b border-gray-100 pb-4">
        <h2 className="text-lg sm:text-xl font-bold text-gray-900 flex items-center gap-3">
          <img src="/phone-icon.webp" alt="Phone" className="w-10 h-10 object-contain shrink-0" />
          <span>3. Direct Organizer Contact Channels</span>
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">Sponsors will communicate with you directly off-platform via phone, email, and telegram once interested!</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">Contact Person / Representative *</label>
          <input type="text" required placeholder="e.g. Sara Tesfaye" value={contactName} onChange={(e) => onChangeField('contact_name', e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 flex items-center gap-1.5">
            <img src="/phone-icon.webp" alt="Phone" className="w-3.5 h-3.5 object-contain" />Direct Phone Number (Callable) *
          </label>
          <input type="tel" required maxLength={10} placeholder="0912345678" value={contactPhone} onChange={(e) => onChangeField('contact_phone', formatPhoneInput(e.target.value))} className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 flex items-center gap-1.5">
            <img src="/mail-icon.webp" alt="Email" className="w-3.5 h-3.5 object-contain" />Official Contact Email *
          </label>
          <input type="email" required placeholder="sponsor-relations@event.org" value={contactEmail} onChange={(e) => onChangeField('contact_email', e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 flex items-center gap-1.5">
            <Send className="w-3.5 h-3.5 text-gray-400" />Telegram Username or Channel (Optional)
          </label>
          <input type="text" placeholder="@saratesfaye or https://t.me/yourchannel" value={contactTelegram} onChange={(e) => onChangeField('contact_telegram', e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm" />
        </div>

        <div className="md:col-span-2 pt-6 border-t border-gray-100">
          <div className="w-full max-w-xl space-y-3.5">
            <div className="flex items-center justify-between pb-1">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-800">Organizer Social Media Links (Displayed to Sponsors)</h3>
                <p className="text-[11px] text-gray-500">Add any social platforms you want displayed on your proposal card</p>
              </div>
              <button type="button" onClick={() => setIsAddSocialOpen(true)} disabled={socials.length >= SOCIAL_PLATFORMS.length} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#63474D]/10 hover:bg-[#63474D]/20 text-[#63474D] text-xs font-bold cursor-pointer disabled:opacity-40 shrink-0">
                <PlusCircle className="w-3.5 h-3.5" /><span>Add Social</span>
              </button>
            </div>
            <div className="space-y-3">
              {socials.map((soc, idx) => {
                const config = getSocialConfig(soc.platform);
                return (
                  <div key={idx} className="flex items-center gap-2.5">
                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${config.borderColor} ${config.bgColor} shadow-2xs`} style={{ color: config.color }} title={config.name}>
                      {config.icon('w-5 h-5')}
                    </div>
                    <input type="text" placeholder={config.placeholder} value={soc.url} onChange={(e) => onSocialChange(idx, 'url', e.target.value)} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm" />
                    <button type="button" onClick={() => onRemoveSocial(idx)} className="p-2.5 text-gray-400 hover:text-red-500 rounded-xl hover:bg-red-50 cursor-pointer shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>

    {isAddSocialOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs" onClick={() => setIsAddSocialOpen(false)}>
        <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-gray-200 space-y-4" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div><h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Add Social Media</h3><p className="text-xs text-gray-500 mt-0.5">Select a platform to add to your pitch</p></div>
            <button type="button" onClick={() => setIsAddSocialOpen(false)} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 cursor-pointer"><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {SOCIAL_PLATFORMS.map((plat) => {
              const isAdded = isPlatformAdded(plat.id);
              return (
                <button key={plat.id} type="button" disabled={isAdded} onClick={() => onSelectPlatformToAdd(plat.id)} className={`p-3 rounded-2xl border text-left flex items-center gap-3 ${isAdded ? 'opacity-40 bg-gray-50 border-gray-200 cursor-not-allowed' : 'bg-white hover:bg-stone-50 border-gray-200 hover:border-[#63474D] cursor-pointer group'}`}>
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${plat.bgColor}`} style={{ color: plat.color }}>{plat.icon('w-5 h-5')}</div>
                  <div className="min-w-0 flex-1"><span className="block text-xs font-bold text-gray-900 truncate">{plat.name}</span><span className={`block text-[10px] ${isAdded ? 'text-gray-400' : 'text-[#63474D] font-semibold'}`}>{isAdded ? 'Added' : 'Select'}</span></div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    )}
  </>
);

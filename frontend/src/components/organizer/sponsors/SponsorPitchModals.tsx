import React from 'react';
import { CheckCircle2, Globe, Handshake, Trash2, X } from 'lucide-react';
import type { IApprovedPitchSponsor, ISponsorshipApplication } from '../../../types/sponsorship';

interface WithdrawPitchModalProps {
  pitch: ISponsorshipApplication | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const WithdrawPitchModal: React.FC<WithdrawPitchModalProps> = ({ pitch, isDeleting, onCancel, onConfirm }) => {
  if (!pitch) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-gray-100 space-y-5 animate-scale-in">
        <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center"><Trash2 className="w-6 h-6" /></div>
        <div>
          <h3 className="font-serif font-bold text-xl text-gray-900">Withdraw Pitch from Marketplace</h3>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">Are you sure you want to withdraw <strong className="text-gray-800">{pitch.event_title}</strong>?</p>
        </div>
        <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/60 text-xs text-stone-600 space-y-1.5">
          <div className="flex items-center justify-between"><span className="font-medium text-stone-500">Category:</span><span className="font-bold text-stone-800">{pitch.category}</span></div>
          <div className="flex items-center justify-between"><span className="font-medium text-stone-500">Goal:</span><span className="font-bold text-stone-900">{pitch.funding_goal.toLocaleString()} {pitch.currency}</span></div>
          <div className="flex items-center justify-between"><span className="font-medium text-stone-500">Interested Sponsors:</span><span className="font-bold text-stone-900">{pitch.interested_sponsors_count || 0}</span></div>
        </div>
        <div className="flex items-center justify-end gap-3 pt-2">
          <button type="button" disabled={isDeleting} onClick={onCancel} className="px-4 py-2.5 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-100 cursor-pointer">Cancel</button>
          <button type="button" disabled={isDeleting} onClick={onConfirm} className="px-5 py-2.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-sm flex items-center gap-2 cursor-pointer disabled:opacity-50">
            {isDeleting ? <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Trash2 className="w-4 h-4" />}
            <span>{isDeleting ? 'Withdrawing...' : 'Withdraw Pitch'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface ApprovedSponsorsModalProps {
  pitch: ISponsorshipApplication | null;
  sponsors: IApprovedPitchSponsor[];
  loading: boolean;
  onClose: () => void;
}

export const ApprovedSponsorsModal: React.FC<ApprovedSponsorsModalProps> = ({ pitch, sponsors, loading, onClose }) => {
  if (!pitch) return null;
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-fade-in">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-stone-200 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-start justify-between gap-4 bg-[#FAF7F5]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-900 border border-emerald-200">Approved Sponsors</span>
              <span className="text-xs text-gray-500">{sponsors.length} Confirmed</span>
            </div>
            <h2 className="text-xl font-serif font-bold text-gray-900">{pitch.event_title}</h2>
            <p className="text-xs text-gray-500 mt-0.5">Vetted and approved by Sheeba Administration.</p>
          </div>
          <button type="button" onClick={onClose} className="p-2 text-gray-400 hover:text-gray-700 rounded-xl hover:bg-gray-100 cursor-pointer"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {loading ? (
            <div className="p-12 text-center text-gray-500">
              <div className="animate-spin w-8 h-8 border-3 border-[#63474D] border-t-transparent rounded-full mx-auto mb-3" />
              <p className="text-sm font-medium">Loading approved sponsors...</p>
            </div>
          ) : sponsors.length === 0 ? (
            <div className="p-10 text-center bg-stone-50 rounded-2xl border border-dashed border-gray-200">
              <div className="w-12 h-12 rounded-2xl bg-stone-200/60 text-gray-400 flex items-center justify-center mx-auto mb-3"><Handshake className="w-6 h-6" /></div>
              <h3 className="text-base font-bold text-gray-900">No Approved Sponsors Yet</h3>
              <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto leading-relaxed">Once an application is approved by administration, details will appear here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {sponsors.map((item) => {
                const sp = item.sponsor;
                return (
                  <div key={item.dealId} className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-xs space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
                      <div className="flex items-center gap-3">
                        {sp.companyLogo ? (
                          <img src={sp.companyLogo} alt={sp.companyName} className="w-11 h-11 rounded-xl object-contain border border-gray-200 p-1 bg-white" />
                        ) : (
                          <div className="w-11 h-11 rounded-xl bg-[#63474D]/10 text-[#63474D] font-bold flex items-center justify-center text-sm">{(sp.companyName || 'SP').slice(0, 2).toUpperCase()}</div>
                        )}
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-gray-900 text-base">{sp.companyName}</h4>
                            {sp.industryCategory && <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">{sp.industryCategory}</span>}
                          </div>
                          <p className="text-xs text-gray-500">Representative: {sp.representativeName}</p>
                        </div>
                      </div>
                      <div className="text-left sm:text-right">
                        <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">{item.packageName || 'Confirmed Tier'}</span>
                        <span className="font-serif font-bold text-[#63474D] text-base">{item.pledgedAmount?.toLocaleString()} ETB</span>
                      </div>
                    </div>

                    {item.proposalMessage && (
                      <div className="p-3 bg-[#FAF7F5] rounded-xl border border-[#63474D]/10">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#63474D] block mb-1">Sponsor Proposal Message</span>
                        <p className="text-xs text-gray-700 leading-relaxed italic">"{item.proposalMessage}"</p>
                      </div>
                    )}

                    <div className="bg-emerald-50/70 border border-emerald-200/60 rounded-xl p-3.5 space-y-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-900 block">Direct Contact Lines</span>
                      <div className="flex flex-wrap gap-2 text-xs">
                        {sp.phone && <a href={`tel:${sp.phone}`} className="px-3 py-1.5 rounded-lg bg-white border border-emerald-200 font-semibold text-emerald-950 flex items-center gap-1.5"><img src="/phone-icon.webp" alt="Phone" className="w-3.5 h-3.5 object-contain" /><span>{sp.phone}</span></a>}
                        {sp.contactEmail && <a href={`mailto:${sp.contactEmail}?subject=Sponsorship%20Coordination%20-${encodeURIComponent(pitch.event_title)}`} className="px-3 py-1.5 rounded-lg bg-white border border-emerald-200 font-semibold text-emerald-950 flex items-center gap-1.5"><img src="/mail-icon.webp" alt="Email" className="w-3.5 h-3.5 object-contain" /><span>{sp.contactEmail}</span></a>}
                        {sp.companyWebsite && <a href={sp.companyWebsite.startsWith('http') ? sp.companyWebsite : `https://${sp.companyWebsite}`} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-white border border-emerald-200 font-semibold text-emerald-950 flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-blue-500" /><span>Website</span></a>}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-gray-400 pt-1">
                      <span>Approved by Sheeba Admin{item.reviewedAt ? ` on ${new Date(item.reviewedAt).toLocaleDateString()}` : ''}</span>
                      <span className="text-emerald-700 font-medium">Authorized Partnership</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
          <span className="flex items-center gap-1.5 text-stone-600 font-medium"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />Authorized by Sheeba Administration.</span>
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold cursor-pointer">Close</button>
        </div>
      </div>
    </div>
  );
};

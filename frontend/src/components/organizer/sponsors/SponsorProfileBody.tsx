import React from 'react';
import { Calendar, ExternalLink, FileText, Globe, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import type { ISponsorPublicProfile, ISponsorRelationshipItem } from '../../../types/sponsorship';

interface SponsorProfileBodyProps {
  loading: boolean;
  error: string | null;
  profile: ISponsorPublicProfile | null;
  dealItem?: ISponsorRelationshipItem | null;
  onRetryClose: () => void;
}

export const SponsorProfileBody: React.FC<SponsorProfileBodyProps> = ({
  loading, error, profile, dealItem, onRetryClose,
}) => (
  <div className="flex-1 overflow-y-auto p-6 space-y-6">
    {loading ? (
      <div className="py-20 text-center space-y-3">
        <div className="w-8 h-8 border-3 border-[#63474D] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-gray-500 font-medium">Loading sponsor profile...</p>
      </div>
    ) : error ? (
      <div className="p-5 bg-red-50 border border-red-200 rounded-2xl text-center space-y-2">
        <p className="text-xs font-semibold text-red-700">{error}</p>
        <button type="button" onClick={onRetryClose} className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50">Close</button>
      </div>
    ) : profile ? (
      <>
        <div className="flex items-start gap-4 pb-6 border-b border-gray-100">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#63474D] to-[#8C656C] text-white flex items-center justify-center font-serif text-2xl font-bold shadow-md shrink-0 overflow-hidden">
            {profile.avatarUrl ? <img src={profile.avatarUrl} alt={profile.name} className="w-full h-full object-cover" /> : (profile.name || 'S')[0].toUpperCase()}
          </div>
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h4 className="font-serif font-bold text-lg text-[#2D1F23] truncate">{profile.name}</h4>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200" title="Verified Sheeba Sponsor">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />Verified
              </span>
            </div>
            {profile.industryCategory
              ? <span className="inline-block px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-[#63474D]/10 text-[#63474D]">{profile.industryCategory}</span>
              : <span className="text-xs text-gray-400 italic">Industry category not specified</span>}
            {profile.memberSince && (
              <p className="text-[11px] text-gray-400 flex items-center gap-1 pt-1"><Calendar className="w-3 h-3" /> Member since {profile.memberSince}</p>
            )}
          </div>
        </div>

        {dealItem && (
          <div className="p-4 bg-[#FAF7F5] rounded-2xl border border-[#AA767C]/15 space-y-2">
            <p className="text-[11px] uppercase tracking-wider font-bold text-[#756366]">Interested In Event Pitch</p>
            <p className="font-serif font-bold text-sm text-[#2D1F23]">{dealItem.application.event_title}</p>
            <div className="flex items-center gap-3 text-xs text-gray-600 pt-1">
              {dealItem.package_name && <span>Package: <strong className="text-gray-900">{dealItem.package_name}</strong></span>}
              {dealItem.pledged_amount ? (
                <span>Pledged: <strong className="text-emerald-700">{dealItem.pledged_amount.toLocaleString()} {dealItem.application.currency || 'ETB'}</strong></span>
              ) : null}
            </div>
          </div>
        )}

        <div className="space-y-2">
          <h5 className="text-xs uppercase tracking-wider font-bold text-gray-500 flex items-center gap-1.5"><FileText className="w-3.5 h-3.5 text-[#63474D]" /> About Organization</h5>
          {profile.bio
            ? <p className="text-xs text-gray-700 leading-relaxed bg-gray-50/70 p-3.5 rounded-xl border border-gray-100">{profile.bio}</p>
            : <p className="text-xs text-gray-400 italic bg-gray-50/50 p-3 rounded-xl border border-dashed border-gray-200">No corporate biography provided yet.</p>}
        </div>

        <div className="space-y-3">
          <h5 className="text-xs uppercase tracking-wider font-bold text-gray-500 flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-[#63474D]" /> Primary Representative</h5>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-xl">
              <span className="text-gray-500">Contact Person</span><span className="font-semibold text-gray-900">{profile.representativeName}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-xl">
              <span className="text-gray-500 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-gray-400" /> Email</span>
              <a href={`mailto:${profile.email}`} className="font-semibold text-[#63474D] hover:underline">{profile.email}</a>
            </div>
            {profile.phone && (
              <div className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-xl">
                <span className="text-gray-500 flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-gray-400" /> Phone</span>
                <a href={`tel:${profile.phone}`} className="font-semibold text-gray-900 hover:underline">{profile.phone}</a>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <h5 className="text-xs uppercase tracking-wider font-bold text-gray-500 flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-[#63474D]" /> Web &amp; Channels</h5>
          <div className="space-y-2 text-xs">
            {profile.website ? (
              <a href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3 bg-blue-50/50 border border-blue-200 rounded-xl text-blue-700 hover:bg-blue-50 transition-colors">
                <span className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" /><span className="truncate max-w-[240px]">{profile.website}</span></span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            ) : <div className="p-3 bg-gray-50 border border-dashed border-gray-200 rounded-xl text-gray-400 italic text-center">Website not provided</div>}
          </div>
        </div>
      </>
    ) : null}
  </div>
);

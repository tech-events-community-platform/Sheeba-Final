import React, { useEffect, useState } from 'react';
import { Building2, X } from 'lucide-react';
import { api } from '../../services/api';
import type { ISponsorPublicProfile, ISponsorRelationshipItem } from '../../types/sponsorship';
import { SponsorProfileBody } from './sponsors/SponsorProfileBody';
import { SponsorProfileFooter } from './sponsors/SponsorProfileFooter';

interface SponsorProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  sponsorId: string | null;
  dealItem?: ISponsorRelationshipItem | null;
  onAcceptDeal?: (dealId: string) => Promise<void>;
  onRejectDeal?: (dealId: string) => Promise<void>;
  onToggleSharing?: (dealId: string, allowSharing: boolean) => Promise<void>;
}

export const SponsorProfileDrawer: React.FC<SponsorProfileDrawerProps> = ({
  isOpen, onClose, sponsorId, dealItem, onAcceptDeal, onRejectDeal: _onRejectDeal, onToggleSharing,
}) => {
  const [profile, setProfile] = useState<ISponsorPublicProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isOpen) { setIsMounted(true); const t = setTimeout(() => setIsVisible(true), 20); return () => clearTimeout(t); }
    setIsVisible(false);
    const t = setTimeout(() => setIsMounted(false), 300);
    return () => clearTimeout(t);
  }, [isOpen]);

  const handleGracefulClose = () => { setIsVisible(false); setTimeout(() => { onClose(); }, 300); };

  useEffect(() => {
    if (!isOpen || !sponsorId) { setProfile(null); setError(null); return; }
    let active = true;
    setLoading(true); setError(null);
    api.sponsorship.getSponsorProfile(sponsorId)
      .then((data) => { if (active) { setProfile(data); setLoading(false); } })
      .catch((err: any) => {
        if (!active) return;
        console.warn('Could not fetch sponsor profile, falling back to dealItem data:', err);
        if (dealItem?.sponsor) {
          setProfile({
            id: dealItem.sponsor.id, name: dealItem.sponsor.company_name || dealItem.sponsor.name,
            representativeName: dealItem.sponsor.representative_name, email: dealItem.sponsor.email,
            companyName: dealItem.sponsor.company_name, industryCategory: dealItem.sponsor.industry_category,
            website: dealItem.sponsor.company_website, phone: dealItem.sponsor.company_phone || dealItem.sponsor.phone,
            avatarUrl: dealItem.sponsor.avatar_url, bio: dealItem.sponsor.bio, memberSince: 'Verified Partner',
          });
        } else setError(err?.message || 'Unable to load sponsor profile.');
        setLoading(false);
      });
    return () => { active = false; };
  }, [isOpen, sponsorId, dealItem]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && isVisible) handleGracefulClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isVisible]);

  if (!isMounted) return null;

  const handleAccept = async () => {
    if (!dealItem || !onAcceptDeal) return;
    setActionLoading(true);
    try { await onAcceptDeal(dealItem.deal_id); } finally { setActionLoading(false); }
  };

  const handleToggleSharing = async (allow: boolean) => {
    if (!dealItem || !onToggleSharing) return;
    setActionLoading(true);
    try { await onToggleSharing(dealItem.deal_id, allow); } finally { setActionLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className={`fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-300 ease-in-out cursor-pointer ${isVisible ? 'opacity-100' : 'opacity-0'}`} onClick={handleGracefulClose} aria-hidden="true" />
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className={`w-screen max-w-md bg-white shadow-2xl flex flex-col border-l border-gray-100 transform transition-transform duration-300 ease-out ${isVisible ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="px-6 py-5 bg-[#FAF7F5] border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="p-2 bg-[#63474D]/10 text-[#63474D] rounded-xl"><Building2 className="w-5 h-5" /></span>
              <div><h3 className="font-serif font-bold text-base text-[#2D1F23]">Sponsor Profile</h3><p className="text-[11px] text-[#756366]">Official verified partner credentials</p></div>
            </div>
            <button type="button" onClick={handleGracefulClose} className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-200/60 transition-all cursor-pointer" title="Close drawer"><X className="w-5 h-5" /></button>
          </div>
          <SponsorProfileBody loading={loading} error={error} profile={profile} dealItem={dealItem} onRetryClose={onClose} />
          <SponsorProfileFooter dealItem={dealItem} actionLoading={actionLoading} onAccept={handleAccept} onToggleSharing={handleToggleSharing} />
        </div>
      </div>
    </div>
  );
};

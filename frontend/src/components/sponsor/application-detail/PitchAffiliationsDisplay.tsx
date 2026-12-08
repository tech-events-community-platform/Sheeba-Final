import React from 'react';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import type { ISponsorshipApplication } from '../../../types/sponsorship';
import { formatExternalLink } from './useSponsorApplicationDetail';

interface PitchAffiliationsDisplayProps {
  application: ISponsorshipApplication;
}

const AffiliationColumn: React.FC<{
  title: string;
  iconSrc: string;
  iconAlt: string;
  items: { name: string; link?: string; subtitle?: string }[];
  linkTitle: string;
}> = ({ title, iconSrc, iconAlt, items, linkTitle }) => (
  <div className="space-y-2.5">
    <div className="flex items-center gap-2">
      <img src={iconSrc} alt={iconAlt} className="w-5 h-5 object-contain shrink-0" />
      <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-gray-700">
        {title} ({items.length})
      </span>
    </div>
    <div className="space-y-2">
      {items.map((item, idx) => (
        <div key={idx} className="p-3 bg-stone-50 border border-stone-200 rounded-xl flex items-start justify-between gap-2 shadow-2xs hover:border-[#63474D]/40 transition-colors">
          <div className="min-w-0">
            <span className="font-bold text-xs sm:text-sm text-gray-900 block truncate">{item.name}</span>
            {item.subtitle && <span className="text-[11px] text-gray-600 block line-clamp-1 mt-0.5">{item.subtitle}</span>}
          </div>
          {item.link && (
            <a href={formatExternalLink(item.link)} target="_blank" rel="noopener noreferrer" className="p-1 text-stone-400 hover:text-[#63474D] rounded-lg hover:bg-stone-200/60 transition-colors shrink-0" title={linkTitle}>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      ))}
    </div>
  </div>
);

export const PitchAffiliationsDisplay: React.FC<PitchAffiliationsDisplayProps> = ({ application }) => {
  const aff = application.affiliations;
  const pastSponsors = aff?.past_sponsors || [];
  const partners = aff?.partners || [];
  const coOrganizers = aff?.co_organizers || [];
  const speakers = aff?.speakers || [];
  const hasRow1 = pastSponsors.length > 0 || partners.length > 0;
  const hasRow2 = coOrganizers.length > 0 || speakers.length > 0;
  const hasAffiliations = hasRow1 || hasRow2;

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start py-5 border-b border-gray-200">
      <div className="md:col-span-4 space-y-1">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-[#2D1F23]">
          Past Sponsors, Partners, Co-Organizers, and Speakers
        </h2>
        <p className="text-xs text-gray-400">
          Track record, previous sponsors, partners, co-organizers, and notable speakers
        </p>
        <div className="pt-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#63474D] bg-[#63474D]/10 px-2.5 py-0.5 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5 text-[#63474D]" />Verified Associations
          </span>
        </div>
      </div>

      <div className="md:col-span-8 space-y-5">
        {hasAffiliations ? (
          <div className="space-y-6">
            {hasRow1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8 items-start">
                {pastSponsors.length > 0 ? (
                  <AffiliationColumn
                    title="Previously Sponsored By" iconSrc="/sponsor-icon.webp" iconAlt="Past Sponsors"
                    linkTitle="Sponsor Website"
                    items={pastSponsors.map((ps) => ({ name: ps.name, link: ps.website }))}
                  />
                ) : <div />}
                {partners.length > 0 ? (
                  <AffiliationColumn
                    title="Partners & Collaborators" iconSrc="/partner-icon.webp" iconAlt="Partners"
                    linkTitle="Partner Website / Profile"
                    items={partners.map((pt) => ({ name: pt.name, link: pt.social }))}
                  />
                ) : <div />}
              </div>
            )}

            {hasRow1 && hasRow2 && <div className="border-t border-gray-200/90" />}

            {hasRow2 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8 items-start">
                {coOrganizers.length > 0 ? (
                  <AffiliationColumn
                    title="Event Co-Organizers" iconSrc="/co-organizer-icon.webp" iconAlt="Co-Organizers"
                    linkTitle="View Co-Organizer Profile / Website"
                    items={coOrganizers.map((co) => ({ name: co.name, link: co.social }))}
                  />
                ) : <div />}
                {speakers.length > 0 ? (
                  <AffiliationColumn
                    title="Featured & Potential Speakers" iconSrc="/speaker-icon.webp" iconAlt="Speakers"
                    linkTitle="View Speaker Profile / Social"
                    items={speakers.map((spk) => ({ name: spk.name, subtitle: spk.role, link: spk.social }))}
                  />
                ) : <div />}
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 bg-stone-50/70 border border-stone-200/80 rounded-xl text-xs text-stone-600 flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-stone-400 shrink-0" />
            <span>
              Organized independently by <strong>{application.organizer_organization || application.organizer_name}</strong>. No external co-organizers or past sponsors listed for this pitch.
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
